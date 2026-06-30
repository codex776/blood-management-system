from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from database import get_db
from models import User, Donation, InventoryItem, BloodRequest, Transfer, Notification
from schemas import UserResponse, DonationResponse, InventoryItemResponse, BloodRequestResponse, TransferResponse
import auth
from typing import List, Dict, Optional
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/stats")
def get_lab_manager_stats(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "lab-manager":
        raise HTTPException(status_code=403, detail="Not authorized")

    pending_tests = db.query(Donation).filter(Donation.status == "pending_test").count()
    inventory_count = db.query(InventoryItem).filter(InventoryItem.status == "available").count()
    active_requests = db.query(BloodRequest).filter(BloodRequest.status == "pending").count()
    pending_transfers = db.query(Transfer).filter(Transfer.status == "pending_approval").count()

    blood_types = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
    inventory_by_type = {}
    for bt in blood_types:
        units = db.query(InventoryItem).filter(
            InventoryItem.blood_type == bt,
            InventoryItem.status == "available"
        ).count()
        inventory_by_type[bt] = units

    return {
        "pending_tests": pending_tests,
        "active_inventory": inventory_count,
        "active_requests": active_requests,
        "pending_transfers": pending_transfers,
        "inventory_breakdown": inventory_by_type
    }

@router.get("/donors", response_model=List[UserResponse])
def search_donors(query: str = "", current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "lab-manager":
        raise HTTPException(status_code=403, detail="Not authorized")

    if query:
        return db.query(User).filter(
            User.role == "donor",
            (User.name.contains(query) | User.email.contains(query))
        ).all()
    return db.query(User).filter(User.role == "donor").all()

@router.post("/donors", response_model=UserResponse)
def register_donor(donor_data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "lab-manager":
        raise HTTPException(status_code=403, detail="Not authorized")

    email = donor_data.get("email")
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Donor with this email already exists")

    hashed_password = auth.get_password_hash("donor123")
    new_donor = User(
        name=donor_data.get("name"),
        email=email,
        hashed_password=hashed_password,
        role="donor",
        blood_type=donor_data.get("blood_type"),
        weight=donor_data.get("weight"),
        last_donation_date=donor_data.get("last_donation_date"),
        zone=donor_data.get("zone", "Central Region")
    )
    db.add(new_donor)
    db.commit()
    db.refresh(new_donor)
    return new_donor

@router.post("/donations", response_model=DonationResponse)
def record_donation(donation_data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "lab-manager":
        raise HTTPException(status_code=403, detail="Not authorized")

    donor_id = donation_data.get("donor_id")
    donor = db.query(User).filter(User.id == donor_id, User.role == "donor").first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor not found")

    today_str = datetime.now().strftime("%Y-%m-%d")
    new_donation = Donation(
        donor_id=donor_id,
        drive_id=donation_data.get("drive_id"),
        location=donation_data.get("location", "Central Lab"),
        date=donation_data.get("date", today_str),
        volume_ml=donation_data.get("volume_ml", 450),
        status="pending_test"
    )
    db.add(new_donation)

    donor.last_donation_date = today_str
    db.commit()
    db.refresh(new_donation)
    return new_donation

@router.get("/inventory")
def get_inventory(
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
    blood_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None)
):
    if current_user.role not in ["lab-manager", "zonal", "lab-tech"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    q = db.query(InventoryItem)
    if blood_type:
        q = q.filter(InventoryItem.blood_type == blood_type)
    if status:
        q = q.filter(InventoryItem.status == status)
    return q.order_by(InventoryItem.expiry_date.asc()).all()

@router.get("/requests", response_model=List[BloodRequestResponse])
def get_blood_requests(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-manager", "zonal", "lab-tech"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(BloodRequest).order_by(BloodRequest.created_at.desc()).all()

@router.post("/requests/{request_id}/reserve")
def reserve_blood_units(request_id: int, unit_ids: List[int], current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-manager", "lab-tech"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    request = db.query(BloodRequest).filter(BloodRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Blood request not found")

    reserved_count = 0
    for uid in unit_ids:
        unit = db.query(InventoryItem).filter(
            InventoryItem.id == uid,
            InventoryItem.status == "available",
            InventoryItem.blood_type == request.blood_type
        ).first()
        if unit:
            unit.status = "reserved"
            unit.facility_name = f"Reserved for Request #{request_id}"
            reserved_count += 1

    request.units_fulfilled += reserved_count
    if request.units_fulfilled >= request.units_needed:
        request.status = "fulfilled"
    elif request.units_fulfilled > 0:
        request.status = "partially_fulfilled"

    db.commit()
    return {"status": "success", "reserved_units": reserved_count, "request_status": request.status}

@router.post("/reservations")
def reserve_blood_units_legacy(reservation_data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "lab-manager":
        raise HTTPException(status_code=403, detail="Not authorized")

    request_id = reservation_data.get("request_id")
    unit_ids: List[int] = reservation_data.get("unit_ids", [])

    request = db.query(BloodRequest).filter(BloodRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Blood request not found")

    reserved_count = 0
    for uid in unit_ids:
        unit = db.query(InventoryItem).filter(
            InventoryItem.id == uid,
            InventoryItem.status == "available",
            InventoryItem.blood_type == request.blood_type
        ).first()
        if unit:
            unit.status = "reserved"
            unit.facility_name = f"Reserved for Request #{request_id}"
            reserved_count += 1

    request.units_fulfilled += reserved_count
    if request.units_fulfilled >= request.units_needed:
        request.status = "fulfilled"
    elif request.units_fulfilled > 0:
        request.status = "partially_fulfilled"

    db.commit()
    return {"status": "success", "reserved_units": reserved_count, "request_status": request.status}

@router.get("/transfers")
def get_transfers(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    transfers = db.query(Transfer).order_by(Transfer.created_at.desc()).all()
    result = []
    for t in transfers:
        unit_ids = t.blood_unit_ids.split(",") if t.blood_unit_ids else []
        result.append({
            "id": t.id,
            "blood_type": "O+",
            "units": len(unit_ids),
            "source_facility": t.source_facility,
            "destination_facility": t.destination_facility,
            "status": t.status if t.status != "pending_approval" else "pending",
            "created_at": t.created_at,
        })
    return result

@router.post("/transfers")
def initiate_transfer(transfer_data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-manager", "zonal"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    unit_ids = transfer_data.get("unit_ids", [])
    unit_ids_str = ",".join(map(str, unit_ids)) if isinstance(unit_ids, list) else str(unit_ids)

    for uid in unit_ids:
        unit = db.query(InventoryItem).filter(InventoryItem.id == uid).first()
        if unit:
            unit.status = "transferred"

    new_transfer = Transfer(
        blood_unit_ids=unit_ids_str,
        source_facility=transfer_data.get("source_facility"),
        destination_facility=transfer_data.get("destination_facility"),
        status="pending_approval",
        created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )
    db.add(new_transfer)
    db.commit()
    db.refresh(new_transfer)
    return {
        "id": new_transfer.id,
        "blood_type": "O+",
        "units": len(unit_ids) if isinstance(unit_ids, list) else 1,
        "source_facility": new_transfer.source_facility,
        "destination_facility": new_transfer.destination_facility,
        "status": "pending",
        "created_at": new_transfer.created_at,
    }
