from sqlalchemy import Column, Integer, String, Enum, Float, Boolean, ForeignKey, Text
from database import Base
import enum

class UserRole(str, enum.Enum):
    donor = "donor"
    lab_manager = "lab-manager"
    lab_tech = "lab-tech"
    zonal = "zonal"
    doctor = "doctor"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(String(50))
    profile_image = Column(String(500), nullable=True)
    blood_type = Column(String(10), nullable=True)
    weight = Column(Integer, nullable=True)
    phone = Column(String(20), nullable=True)
    last_donation_date = Column(String(50), nullable=True)
    zone = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

class BloodDrive(Base):
    __tablename__ = "blood_drives"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    location = Column(String(255))
    date = Column(String(50))
    start_time = Column(String(50))
    end_time = Column(String(50))
    status = Column(String(50), default="active")

class Donation(Base):
    __tablename__ = "donations"

    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("users.id"))
    drive_id = Column(Integer, ForeignKey("blood_drives.id"), nullable=True)
    location = Column(String(255))
    date = Column(String(50))
    volume_ml = Column(Integer, default=450)
    status = Column(String(50), default="pending_test")

    hemoglobin = Column(Float, nullable=True)
    hiv_status = Column(String(50), nullable=True)
    hepatitis_b = Column(String(50), nullable=True)
    hepatitis_c = Column(String(50), nullable=True)
    syphilis = Column(String(50), nullable=True)
    technician_notes = Column(Text, nullable=True)

class InventoryItem(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    donation_id = Column(Integer, ForeignKey("donations.id"))
    blood_type = Column(String(10))
    component_type = Column(String(50))
    volume_ml = Column(Integer)
    expiry_date = Column(String(50))
    status = Column(String(50), default="available")
    facility_name = Column(String(255))

class BloodRequest(Base):
    __tablename__ = "blood_requests"

    id = Column(Integer, primary_key=True, index=True)
    facility_name = Column(String(255))
    blood_type = Column(String(10))
    component_type = Column(String(50), default="whole_blood")
    units_needed = Column(Integer)
    units_fulfilled = Column(Integer, default=0)
    urgency = Column(String(50))
    status = Column(String(50), default="pending")
    created_at = Column(String(50))

class Transfer(Base):
    __tablename__ = "transfers"

    id = Column(Integer, primary_key=True, index=True)
    blood_unit_ids = Column(Text)
    source_facility = Column(String(255))
    destination_facility = Column(String(255))
    status = Column(String(50), default="pending_approval")
    created_at = Column(String(50))

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(Text)
    is_read = Column(Boolean, default=False)
    created_at = Column(String(50))
