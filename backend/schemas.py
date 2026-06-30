from pydantic import BaseModel, EmailStr
from typing import Optional, List

class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str
    phone: Optional[str] = None
    blood_type: Optional[str] = None
    weight: Optional[int] = None
    last_donation_date: Optional[str] = None
    zone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    profile_image: Optional[str] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# Blood Drive Schemas
class BloodDriveBase(BaseModel):
    name: str
    location: str
    date: str
    start_time: str
    end_time: str
    status: str = "active"

class BloodDriveCreate(BloodDriveBase):
    pass

class BloodDriveResponse(BloodDriveBase):
    id: int

    class Config:
        from_attributes = True

# Donation Schemas
class DonationBase(BaseModel):
    donor_id: int
    drive_id: Optional[int] = None
    location: str
    date: str
    volume_ml: int = 450
    status: str = "pending_test"

class DonationCreate(BaseModel):
    donor_email: str
    drive_id: Optional[int] = None
    location: str
    date: str
    volume_ml: int = 450

class DonationUpdateResults(BaseModel):
    hemoglobin: float
    hiv_status: str
    hepatitis_b: str
    hepatitis_c: str
    syphilis: str
    technician_notes: Optional[str] = None

class DonationResponse(DonationBase):
    id: int
    hemoglobin: Optional[float] = None
    hiv_status: Optional[str] = None
    hepatitis_b: Optional[str] = None
    hepatitis_c: Optional[str] = None
    syphilis: Optional[str] = None
    technician_notes: Optional[str] = None

    class Config:
        from_attributes = True

# Inventory Schemas
class InventoryItemBase(BaseModel):
    donation_id: int
    blood_type: str
    component_type: str
    volume_ml: int
    expiry_date: str
    status: str = "available"
    facility_name: str

class InventoryItemResponse(InventoryItemBase):
    id: int

    class Config:
        from_attributes = True

# Blood Request Schemas
class BloodRequestBase(BaseModel):
    facility_name: Optional[str] = None
    blood_type: str
    component_type: str = "whole_blood"
    units_needed: int
    urgency: str
    status: str = "pending"

class BloodRequestCreate(BloodRequestBase):
    pass

class BloodRequestResponse(BloodRequestBase):
    id: int
    units_fulfilled: int
    created_at: str

    class Config:
        from_attributes = True

# Transfer Schemas
class TransferBase(BaseModel):
    blood_unit_ids: str
    source_facility: str
    destination_facility: str
    status: str = "pending_approval"

class TransferCreate(TransferBase):
    pass

class TransferResponse(TransferBase):
    id: int
    created_at: str

    class Config:
        from_attributes = True

# Notification Schemas
class NotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    is_read: bool
    created_at: str

    class Config:
        from_attributes = True
