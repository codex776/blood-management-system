from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, Donation, InventoryItem, BloodRequest, Transfer, Notification
from schemas import TransferResponse, NotificationResponse
import auth
from typing import List, Dict
from datetime import datetime
from sms_service import sms_service

router = APIRouter()

@router.get("/stats")
def get_zonal_stats(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")

    total_units = db.query(InventoryItem).filter(InventoryItem.status == "available").count()

    pending_transfers_count = db.query(Transfer).filter(Transfer.status == "pending_approval").count()

    critical_alerts = db.query(BloodRequest).filter(
        BloodRequest.status == "pending",
        BloodRequest.urgency.in_(["emergency", "urgent"])
    ).count()

    donor_count = db.query(User).filter(User.role == "donor").count()

    blood_types = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
    inventory_breakdown = {}
    for bt in blood_types:
        units = db.query(InventoryItem).filter(
            InventoryItem.blood_type == bt,
            InventoryItem.status == "available"
        ).count()
        inventory_breakdown[bt] = units

    recent_requests = db.query(BloodRequest).filter(
        BloodRequest.status == "pending"
    ).order_by(BloodRequest.created_at.desc()).limit(5).all()

    return {
        "total_zonal_stock": total_units,
        "active_hospital_requests": critical_alerts,
        "pending_transfers": pending_transfers_count,
        "registered_donors": donor_count,
        "donor_total": donor_count,
        "total_units": total_units,
        "active_alerts": critical_alerts,
        "donor_growth_pct": 8,
        "zone_name": current_user.zone or "Central Region",
        "inventory_breakdown": inventory_breakdown,
        "recent_requests": [
            {
                "id": r.id,
                "facility_name": r.facility_name,
                "blood_type": r.blood_type,
                "units_needed": r.units_needed,
                "urgency": r.urgency,
            }
            for r in recent_requests
        ]
    }

@router.get("/hospitals")
def get_hospital_inventory_levels(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")

    hospitals = [
        {"name": "Muhimbili National Hospital", "district": "Dar es Salaam", "inv_level": 12, "efficiency": 88, "status": "CRITICAL"},
        {"name": "Aga Khan Hospital", "district": "Dar es Salaam", "inv_level": 34, "efficiency": 92, "status": "LOW"},
        {"name": "Hindu Mandal Hospital", "district": "Dar es Salaam", "inv_level": 78, "efficiency": 95, "status": "STABLE"},
        {"name": "Bugando Medical Centre", "district": "Mwanza", "inv_level": 65, "efficiency": 89, "status": "STABLE"},
        {"name": "Kilimanjaro Christian Medical Centre", "district": "Moshi", "inv_level": 82, "efficiency": 91, "status": "STABLE"}
    ]

    for hospital in hospitals:
        pending_reqs = db.query(BloodRequest).filter(
            BloodRequest.facility_name == hospital["name"],
            BloodRequest.status == "pending"
        ).count()
        if pending_reqs > 2:
            hospital["status"] = "CRITICAL"
            hospital["inv_level"] = 10
        elif pending_reqs > 0:
            hospital["status"] = "LOW"
            hospital["inv_level"] = 30

    return hospitals

@router.get("/transfers")
def get_transfers(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")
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

@router.get("/donor-map")
def get_donor_map(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")
    donors = db.query(User).filter(User.role == "donor").all()
    return [
        {
            "id": d.id,
            "name": d.name,
            "blood_type": d.blood_type,
            "zone": d.zone,
            "latitude": d.latitude,
            "longitude": d.longitude,
            "last_donation_date": d.last_donation_date,
        }
        for d in donors
        if d.latitude and d.longitude
    ]

@router.get("/requests")
def get_requests(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(BloodRequest).order_by(BloodRequest.created_at.desc()).all()

@router.post("/transfers/{transfer_id}/approve")
def approve_transfer(transfer_id: int, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")

    transfer = db.query(Transfer).filter(Transfer.id == transfer_id).first()
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found")

    if transfer.status != "pending_approval":
        raise HTTPException(status_code=400, detail="Transfer is not in pending status")

    transfer.status = "completed"

    unit_ids = transfer.blood_unit_ids.split(",")
    for uid_str in unit_ids:
        if uid_str.strip():
            uid = int(uid_str)
            item = db.query(InventoryItem).filter(InventoryItem.id == uid).first()
            if item:
                item.facility_name = transfer.destination_facility
                item.status = "available"

    db.commit()
    db.refresh(transfer)
    return {
        "id": transfer.id,
        "blood_type": "O+",
        "units": len(unit_ids),
        "source_facility": transfer.source_facility,
        "destination_facility": transfer.destination_facility,
        "status": "approved",
        "created_at": transfer.created_at,
    }

@router.post("/transfers/{transfer_id}/reject")
def reject_transfer(transfer_id: int, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")

    transfer = db.query(Transfer).filter(Transfer.id == transfer_id).first()
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found")

    if transfer.status != "pending_approval":
        raise HTTPException(status_code=400, detail="Transfer is not in pending status")

    transfer.status = "rejected"

    unit_ids = transfer.blood_unit_ids.split(",")
    for uid_str in unit_ids:
        if uid_str.strip():
            uid = int(uid_str)
            item = db.query(InventoryItem).filter(InventoryItem.id == uid).first()
            if item:
                item.status = "available"

    db.commit()
    db.refresh(transfer)
    return {
        "id": transfer.id,
        "blood_type": "O+",
        "units": len(unit_ids),
        "source_facility": transfer.source_facility,
        "destination_facility": transfer.destination_facility,
        "status": "rejected",
        "created_at": transfer.created_at,
    }

@router.post("/broadcast")
def issue_regional_alert(alert_data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "zonal":
        raise HTTPException(status_code=403, detail="Not authorized")

    blood_type = alert_data.get("blood_type", "O+")
    message = alert_data.get("message", f"Urgent need for {blood_type} blood donation in your area. Please schedule an appointment.")
    send_sms = alert_data.get("send_sms", False)

    donors = db.query(User).filter(
        User.role == "donor",
        User.blood_type == blood_type
    ).all()

    sent_count = 0
    sms_results = []
    today_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    for donor in donors:
        notif = Notification(
            user_id=donor.id,
            message=f"[REGIONAL EMERGENCY ALERT] {message}",
            created_at=today_str
        )
        db.add(notif)
        sent_count += 1

        if send_sms and donor.phone:
            sms_result = sms_service.send_sms(donor.phone, f"BDMS ALERT: {message}")
            sms_results.append(sms_result)

    db.commit()

    phone_number = alert_data.get("phone_number")
    if send_sms and not sms_results and phone_number:
        sms_results.append(sms_service.send_sms(phone_number, f"BDMS ALERT: {message}"))

    return {
        "status": "success",
        "broadcast_sent_to": sent_count,
        "sms_sent": len(sms_results),
        "sms_results": sms_results,
    }
