from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Donation, InventoryItem, BloodRequest, Transfer
import auth
from typing import Dict, List
from datetime import datetime
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from ml_model import predict_donation_likelihood, load_model

router = APIRouter()

@router.post("/predict-donor")
def predict_donor(
    data: Dict,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    recency = float(data.get("recency_months", 0))
    frequency = int(data.get("frequency", 0))
    monetary = float(data.get("monetary_cc", 0))
    time_m = float(data.get("time_months", 0))

    result = predict_donation_likelihood(recency, frequency, monetary, time_m)
    return result

@router.get("/donor-prediction/{donor_id}")
def predict_donor_by_id(
    donor_id: int,
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role not in ["lab-manager", "zonal"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    donor = db.query(User).filter(User.id == donor_id, User.role == "donor").first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor not found")

    donations = db.query(Donation).filter(Donation.donor_id == donor_id).order_by(Donation.date.desc()).all()
    frequency = len(donations)
    total_volume = sum(d.volume_ml for d in donations)

    if donor.last_donation_date:
        try:
            last_date = datetime.strptime(donor.last_donation_date, "%Y-%m-%d")
            recency = max(0, (datetime.now() - last_date).days / 30.0)
        except ValueError:
            recency = 12
    else:
        recency = 12

    time_months = 12

    first_donation = donations[-1] if donations else None
    if first_donation and first_donation.date:
        try:
            first_date = datetime.strptime(first_donation.date, "%Y-%m-%d")
            time_months = max(1, (datetime.now() - first_date).days / 30.0)
        except ValueError:
            time_months = 12

    monetary = total_volume

    result = predict_donation_likelihood(recency, frequency, monetary, time_months)

    return {
        "donor_id": donor_id,
        "donor_name": donor.name,
        "donor_blood_type": donor.blood_type or "Unknown",
        "features": {
            "recency_months": round(recency, 1),
            "frequency": frequency,
            "monetary_cc": monetary,
            "time_months": round(time_months, 1),
        },
        "prediction": result,
    }

@router.get("/zonal-forecast")
def get_zonal_forecast(
    current_user: User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role not in ["zonal", "lab-manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    blood_types = ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
    forecast = {}

    for bt in blood_types:
        current_stock = db.query(InventoryItem).filter(
            InventoryItem.blood_type == bt,
            InventoryItem.status == "available"
        ).count()

        active_donors = db.query(User).filter(
            User.role == "donor",
            User.blood_type == bt
        ).count()

        pending_requests = db.query(BloodRequest).filter(
            BloodRequest.blood_type == bt,
            BloodRequest.status.in_(["pending", "partially_fulfilled"])
        ).count()

        forecast[bt] = {
            "current_stock": current_stock,
            "active_donors": active_donors,
            "pending_requests": pending_requests,
            "stock_status": "CRITICAL" if current_stock <= 2 else "LOW" if current_stock <= 5 else "STABLE" if current_stock <= 15 else "SURPLUS",
        }

    return {
        "forecast": forecast,
        "generated_at": datetime.now().isoformat(),
    }

@router.get("/model-info")
def get_model_info():
    try:
        model, scaler, metrics = load_model()
        return {
            "model": "RandomForestClassifier",
            "features": ["recency_months", "frequency", "monetary_cc", "time_months"],
            "performance": metrics or "No cached metrics",
            "status": "active",
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}
