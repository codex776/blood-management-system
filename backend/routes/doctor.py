from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, BloodRequest, Notification
from schemas import BloodRequestCreate, BloodRequestResponse
import auth
from typing import List
from datetime import datetime

router = APIRouter()

@router.post("/requests", response_model=BloodRequestResponse)
def create_blood_request(request_data: BloodRequestCreate, current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role not in ["doctor", "lab-tech", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized to create blood requests")
    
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

@router.get("/requests", response_model=List[BloodRequestResponse])
def get_my_requests(current_user: User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return db.query(BloodRequest).filter(BloodRequest.facility_name == current_user.name).order_by(BloodRequest.created_at.desc()).all()
