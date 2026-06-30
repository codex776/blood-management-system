from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import User, Donation, InventoryItem, Notification, BloodRequest, BloodDrive
from schemas import DonationResponse, DonationUpdateResults, BloodRequestCreate, BloodRequestResponse, BloodDriveCreate, BloodDriveResponse
import auth
from typing import List, Dict, Optional
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/stats")
def get_lab_tech_stats(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    screened = db.query(InventoryItem).count()
    unscreened = db.query(Donation).filter(Donation.status == "pending_test").count()
    today = datetime.now().strftime("%Y-%m-%d")
    donations_today = db.query(Donation).filter(func.date(Donation.date) == today).count()

    return {
        "screened_units": screened,
        "unscreened_units": unscreened,
        "donations_today": donations_today,
    }


@router.get("/inventory")
def get_inventory_items(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    items = db.query(InventoryItem).filter(InventoryItem.status == "available").order_by(InventoryItem.expiry_date.asc()).all()
    result = []
    for item in items:
        result.append({
            "id": item.id,
            "donation_id": item.donation_id,
            "blood_type": item.blood_type,
            "component_type": item.component_type,
            "volume_ml": item.volume_ml,
            "expiry_date": item.expiry_date,
            "status": item.status,
            "facility_name": item.facility_name,
        })

    matrix = (
        db.query(InventoryItem.blood_type, InventoryItem.component_type, func.count(InventoryItem.id))
        .filter(InventoryItem.status == "available")
        .group_by(InventoryItem.blood_type, InventoryItem.component_type)
        .all()
    )
    matrix_dict = {}
    for bt, ct, cnt in matrix:
        if bt not in matrix_dict:
            matrix_dict[bt] = {}
        matrix_dict[bt][ct] = cnt

    component_counts = (
        db.query(InventoryItem.component_type, func.count(InventoryItem.id))
        .filter(InventoryItem.status == "available")
        .group_by(InventoryItem.component_type)
        .all()
    )
    component_summary = {row[0]: row[1] for row in component_counts}

    today = datetime.now()
    expiring_soon = []
    for item in result:
        try:
            exp_date = datetime.strptime(item["expiry_date"], "%Y-%m-%d")
            hours_left = (exp_date - today).total_seconds() / 3600
            if 0 <= hours_left <= 48:
                expiring_soon.append({
                    **item,
                    "expires_in_hours": round(hours_left),
                    "expires_in_label": f"{'Expired' if hours_left <= 0 else f'Expires in {int(hours_left)}h' if hours_left < 24 else f'Expires in {int(hours_left//24)}d'}",
                })
        except ValueError:
            pass
    expiring_soon.sort(key=lambda x: x["expires_in_hours"])

    return {
        "items": result,
        "total_items": len(result),
        "component_summary": component_summary,
        "blood_type_matrix": matrix_dict,
        "expiring_soon": expiring_soon[:10],
    }


@router.get("/inventory-summary")
def get_inventory_summary(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    counts = (
        db.query(InventoryItem.component_type, func.count(InventoryItem.id))
        .filter(InventoryItem.status == "available")
        .group_by(InventoryItem.component_type)
        .all()
    )
    summary = {row[0]: row[1] for row in counts}
    return summary


@router.post("/donations/register")
def register_donation(data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    donor_name = data.get("donor_name", "").strip()
    phone = data.get("phone_number", "").strip()
    donation_date = data.get("date", datetime.now().strftime("%Y-%m-%d"))
    location = data.get("location", "")
    blood_group = data.get("blood_group", "O")
    rh_factor = data.get("rh_factor", "pos")
    volume_ml = int(data.get("volume_ml", 450))

    if not donor_name:
        raise HTTPException(status_code=400, detail="Donor name is required")

    donor = None
    if phone:
        donor = db.query(User).filter(User.email.contains(phone)).first()

    if not donor:
        import random
        fake_email = f"donor.{donor_name.lower().replace(' ', '.')}.{random.randint(100,999)}@bdms.local"
        donor = User(
            name=donor_name,
            email=fake_email,
            hashed_password="",
            role="donor",
            blood_type=f"{blood_group}{'+' if rh_factor == 'pos' else '-'}",
        )
        db.add(donor)
        db.flush()

    new_donation = Donation(
        donor_id=donor.id,
        drive_id=None,
        location=location,
        date=donation_date,
        volume_ml=volume_ml,
        status="pending_test",
    )
    db.add(new_donation)
    db.commit()
    db.refresh(new_donation)

    return {
        "id": new_donation.id,
        "donor_name": donor.name,
        "blood_type": f"{blood_group}{'+' if rh_factor == 'pos' else '-'}",
        "date": donation_date,
        "location": location,
        "message": f"Bag registered successfully for {donor.name}",
    }

@router.get("/queue")
def get_lab_queue(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    donations = db.query(Donation).filter(Donation.status == "pending_test").order_by(Donation.date.asc()).all()
    result = []
    for d in donations:
        donor = db.query(User).filter(User.id == d.donor_id).first()
        result.append({
            "id": d.id,
            "donor_id": d.donor_id,
            "donor_name": donor.name if donor else "Unknown",
            "donor_blood_type": donor.blood_type or "Unknown",
            "drive_id": d.drive_id,
            "location": d.location,
            "date": d.date,
            "volume_ml": d.volume_ml,
            "status": d.status,
            "hemoglobin": d.hemoglobin,
            "hiv_status": d.hiv_status,
            "hepatitis_b": d.hepatitis_b,
            "hepatitis_c": d.hepatitis_c,
            "syphilis": d.syphilis,
            "technician_notes": d.technician_notes,
        })
    return result

@router.post("/donations/{donation_id}/certify")
def certify_test_results(donation_id: int, results: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    donation = db.query(Donation).filter(Donation.id == donation_id).first()
    if not donation:
        raise HTTPException(status_code=404, detail="Donation record not found")
        
    if donation.status != "pending_test":
        raise HTTPException(status_code=400, detail="Donation results already certified")
        
    hemoglobin = float(results.get("hemoglobin", 13.5))
    hiv = results.get("hiv_status", "negative")
    hep_b = results.get("hepatitis_b", "negative")
    hep_c = results.get("hepatitis_c", "negative")
    syphilis = results.get("syphilis", "negative")
    notes = results.get("technician_notes", "")

    blood_group = results.get("blood_group", "O")
    rh_factor = results.get("rh_factor", "pos")
    confirmed_blood_type = f"{blood_group}{'+' if rh_factor == 'pos' else '-'}"

    donation.hemoglobin = hemoglobin
    donation.hiv_status = hiv
    donation.hepatitis_b = hep_b
    donation.hepatitis_c = hep_c
    donation.syphilis = syphilis
    donation.technician_notes = notes

    is_safe = (hiv == "negative" and hep_b == "negative" and hep_c == "negative" and syphilis == "negative" and hemoglobin >= 12.5)

    if is_safe:
        donation.status = "approved"

        try:
            coll_date = datetime.strptime(donation.date, "%Y-%m-%d")
        except ValueError:
            coll_date = datetime.now()
        exp_date = coll_date + timedelta(days=42)

        new_bag = InventoryItem(
            donation_id=donation.id,
            blood_type=confirmed_blood_type,
            component_type="whole_blood",
            volume_ml=donation.volume_ml,
            expiry_date=exp_date.strftime("%Y-%m-%d"),
            status="available",
            facility_name="Central Lab"
        )
        db.add(new_bag)

        donor = db.query(User).filter(User.id == donation.donor_id).first()
        if donor:
            donor.blood_type = confirmed_blood_type
            notif = Notification(
                user_id=donor.id,
                message=f"Thank you! Your blood donation on {donation.date} was certified safe and is ready to save lives. Confirmed Blood Type: {confirmed_blood_type}.",
                created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            )
            db.add(notif)
    else:
        donation.status = "rejected"
        donor = db.query(User).filter(User.id == donation.donor_id).first()
        if donor:
            notif = Notification(
                user_id=donor.id,
                message=f"Your blood donation from {donation.date} has been processed by the lab. Thank you for your support.",
                created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            )
            db.add(notif)
            
    db.commit()
    return {
        "status": donation.status,
        "is_safe": is_safe,
        "confirmed_type": confirmed_blood_type
    }

@router.get("/drives", response_model=List[BloodDriveResponse])
def get_blood_drives(
    status: Optional[str] = Query(None),
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    q = db.query(BloodDrive).order_by(BloodDrive.date.desc())
    if status:
        q = q.filter(BloodDrive.status == status)
    return q.all()

@router.post("/drives", response_model=BloodDriveResponse)
def create_blood_drive(drive_data: BloodDriveCreate, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    new_drive = BloodDrive(
        name=drive_data.name,
        location=drive_data.location,
        date=drive_data.date,
        start_time=drive_data.start_time,
        end_time=drive_data.end_time,
        status=drive_data.status,
    )
    db.add(new_drive)
    db.commit()
    db.refresh(new_drive)
    return new_drive

@router.post("/inventory/{item_id}/dispatch")
def dispatch_inventory_item(item_id: int, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    item = db.query(InventoryItem).filter(InventoryItem.id == item_id, InventoryItem.status == "available").first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found or already allocated")
    item.status = "dispatched"
    db.commit()
    return {"status": "success", "message": f"Unit #{item_id} dispatched successfully"}

@router.get("/requests", response_model=List[BloodRequestResponse])
def get_blood_requests(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(BloodRequest).order_by(BloodRequest.created_at.desc()).all()

@router.post("/requests", response_model=BloodRequestResponse)
def create_blood_request(request_data: BloodRequestCreate, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    new_request = BloodRequest(
        facility_name=request_data.facility_name or current_user.name,
        blood_type=request_data.blood_type,
        component_type=request_data.component_type,
        units_needed=request_data.units_needed,
        urgency=request_data.urgency,
        status="pending",
        created_at=datetime.now().strftime("%Y-%m-%d")
    )
    db.add(new_request)
    db.commit()
    db.refresh(new_request)
    return new_request

@router.get("/inventory-by-type")
def get_inventory_by_type(
    blood_type: str = Query(...),
    status: Optional[str] = Query(None),
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    q = db.query(InventoryItem).filter(InventoryItem.blood_type == blood_type)
    if status:
        q = q.filter(InventoryItem.status == status)
    return q.order_by(InventoryItem.expiry_date.asc()).all()

@router.post("/requests/{request_id}/reserve")
def reserve_blood_units(request_id: int, unit_ids: List[int], current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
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

@router.get("/logs")
def get_certified_logs(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    donations = db.query(Donation).filter(Donation.status.in_(["approved", "rejected"])).order_by(Donation.date.desc()).limit(50).all()
    result = []
    for d in donations:
        donor = db.query(User).filter(User.id == d.donor_id).first()
        result.append({
            "id": d.id,
            "donor_id": d.donor_id,
            "donor_name": donor.name if donor else "Unknown",
            "donor_blood_type": donor.blood_type or "Unknown",
            "drive_id": d.drive_id,
            "location": d.location,
            "date": d.date,
            "volume_ml": d.volume_ml,
            "status": d.status,
            "hemoglobin": d.hemoglobin,
            "hiv_status": d.hiv_status,
            "hepatitis_b": d.hepatitis_b,
            "hepatitis_c": d.hepatitis_c,
            "syphilis": d.syphilis,
            "technician_notes": d.technician_notes,
        })
    return result
