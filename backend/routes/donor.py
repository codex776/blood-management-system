from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, BloodDrive, Donation, BloodRequest, Notification
from schemas import BloodDriveResponse, DonationResponse, NotificationResponse, BloodRequestResponse, BloodRequestCreate
import auth
from typing import List, Dict
from datetime import datetime

router = APIRouter()

@router.get("/stats")
def get_donor_stats(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "donor":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Calculate donations count
    donations = db.query(Donation).filter(Donation.donor_id == current_user.id).all()
    total_donations = len(donations)
    
    # Lives saved estimated: usually 3 lives per donation
    lives_saved = total_donations * 3
    
    # Total units in liters or ml (450ml per bag)
    total_volume_ml = sum(d.volume_ml for d in donations)
    total_units = round(total_volume_ml / 1000.0, 1) # represent as Units in Liters (e.g. 5.4 Liters)
    
    # Determine eligibility (e.g., 56 days since last donation)
    eligible = True
    reason = "Eligible to Donate"
    last_date_str = current_user.last_donation_date
    
    if last_date_str:
        try:
            last_date = datetime.strptime(last_date_str, "%Y-%m-%d")
            days_since = (datetime.now() - last_date).days
            if days_since < 56:
                eligible = False
                days_left = 56 - days_since
                reason = f"Eligible in {days_left} days"
        except ValueError:
            pass

    return {
        "donor_class": "Gold Donor" if total_donations >= 10 else "Silver Donor" if total_donations >= 5 else "Bronze Donor",
        "blood_type": current_user.blood_type or "O+",
        "total_donations": total_donations,
        "lives_saved": lives_saved,
        "total_units": f"{total_units} Units",
        "eligible": eligible,
        "eligibility_reason": reason,
        "last_donation_date": last_date_str or "Never",
        "weight": current_user.weight or 70
    }

@router.get("/history", response_model=List[DonationResponse])
def get_donor_history(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "donor":
        raise HTTPException(status_code=403, detail="Not authorized")
    return db.query(Donation).filter(Donation.donor_id == current_user.id).order_by(Donation.date.desc()).all()

@router.get("/drives", response_model=List[BloodDriveResponse])
def get_upcoming_drives(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return db.query(BloodDrive).filter(BloodDrive.status == "active").all()

@router.post("/appointments")
def book_appointment(appointment_data: Dict, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "donor":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    drive_id = appointment_data.get("drive_id")
    location = appointment_data.get("location", "Central Lab")
    date_str = appointment_data.get("date", datetime.now().strftime("%Y-%m-%d"))
    
    # Create a donation entry marked as "pending_test" (acting as the appointment/booking)
    new_booking = Donation(
        donor_id=current_user.id,
        drive_id=drive_id,
        location=location,
        date=date_str,
        volume_ml=450,
        status="pending_test"
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
    
    # Add booking notification
    new_notif = Notification(
        user_id=current_user.id,
        message=f"Appointment scheduled at {location} on {date_str}.",
        created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )
    db.add(new_notif)
    db.commit()
    
    return {"message": "Appointment scheduled successfully", "donation_id": new_booking.id}

@router.get("/notifications", response_model=List[NotificationResponse])
def get_notifications(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return db.query(Notification).filter(Notification.user_id == current_user.id).order_by(Notification.created_at.desc()).all()

@router.post("/notifications/{notif_id}/read")
def mark_notification_read(notif_id: int, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == current_user.id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"status": "success"}

@router.get("/requests", response_model=List[BloodRequestResponse])
def get_urgent_requests(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    blood_type = current_user.blood_type or "O+"
    return db.query(BloodRequest).filter(
        BloodRequest.status == "pending",
        BloodRequest.blood_type == blood_type
    ).all()

@router.post("/requests/new")
def create_blood_request(req: BloodRequestCreate, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "donor":
        raise HTTPException(status_code=403, detail="Not authorized")
    new_req = BloodRequest(
        facility_name=req.facility_name or "Self Request",
        blood_type=req.blood_type,
        component_type=req.component_type,
        units_needed=req.units_needed,
        urgency=req.urgency,
        status="pending",
        created_at=datetime.now().strftime("%Y-%m-%d")
    )
    db.add(new_req)
    db.commit()
    db.refresh(new_req)
    return {"message": "Blood request created successfully", "request_id": new_req.id}

@router.post("/notifications/clear-all")
def clear_all_notifications(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({Notification.is_read: True})
    db.commit()
    return {"status": "success"}
