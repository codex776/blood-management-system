from database import SessionLocal, engine, Base
from models import User, BloodDrive, Donation, InventoryItem, BloodRequest, Transfer, Notification
import auth
from datetime import datetime, timedelta

def seed_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        print("Seeding database with enhanced sample data...")
        password_hash = auth.get_password_hash("password123")

        # ===== 1. USERS (10 total: 6 donors + 4 staff) =====
        donors_data = [
            ("Juma Rashid", "donor@example.com", "+255712345678", "O+", 68, "2026-01-15", "Dar es Salaam", -6.7924, 39.2083),
            ("Asha Bakari", "donor2@example.com", "+255713456789", "A-", 62, "2026-02-10", "Dar es Salaam", -6.8150, 39.2800),
            ("Emmanuel Mwita", "donor3@example.com", "+255714567890", "AB+", 80, "2026-03-01", "Dar es Salaam", -6.7500, 39.1900),
            ("Neema Kimaro", "donor4@example.com", "+255715678901", "O-", 55, "2026-04-20", "Coastal Zone", -6.8800, 39.3200),
            ("Baraka Samwel", "donor5@example.com", "+255716789012", "B+", 73, "2026-05-01", "Dar es Salaam", -6.7700, 39.2300),
            ("Grace Mwangi", "donor6@example.com", "+255717890123", "O+", 60, None, "Dar es Salaam", -6.8000, 39.2500),
        ]
        donors = []
        for name, email, phone, bt, w, ldd, zone, lat, lng in donors_data:
            d = User(name=name, email=email, hashed_password=password_hash, role="donor", phone=phone, blood_type=bt, weight=w, last_donation_date=ldd, zone=zone, latitude=lat, longitude=lng)
            db.add(d)
            donors.append(d)

        manager = User(name="Dr. Sarah Mason", email="manager@example.com", hashed_password=password_hash, role="lab-manager", phone="+255718901234", zone="Dar es Salaam")
        tech = User(name="Peter John", email="tech@example.com", hashed_password=password_hash, role="lab-tech", phone="+255719012345", zone="Dar es Salaam")
        zonal = User(name="Chief Officer Mwinyi", email="zonal@example.com", hashed_password=password_hash, role="zonal", phone="+255720123456", zone="Dar es Salaam")
        super_admin = User(name="Super Admin Augustino", email="augustinomagnus@gmail.com", hashed_password=password_hash, role="zonal", phone="+255721234567", zone="Dar es Salaam")

        db.add_all([manager, tech, zonal, super_admin])
        db.commit()
        for d in donors:
            db.refresh(d)
        donor1, donor2, donor3, donor4, donor5, donor6 = donors

        # ===== 2. BLOOD DRIVES (5 drives) =====
        today = datetime.now()
        drives = [
            ("Kariakoo Market Blood Drive", "Kariakoo Market, Dar es Salaam", today + timedelta(days=5), "09:00", "17:00", "active"),
            ("UDSM Campus Blood Drive", "University of Dar es Salaam", today + timedelta(days=9), "10:00", "16:00", "active"),
            ("Mlimani City Mall Drive", "Mlimani City Mall, Dar es Salaam", today + timedelta(days=15), "09:30", "18:00", "active"),
            ("Muhimbili National Hospital Drive", "Muhimbili Hospital, Dar es Salaam", today + timedelta(days=22), "08:00", "16:00", "active"),
            ("Sinza Community Drive", "Sinza Health Center, Dar es Salaam", today + timedelta(days=12), "09:00", "15:00", "active"),
        ]
        drive_objs = []
        for name, loc, dt, st, et, status in drives:
            bd = BloodDrive(name=name, location=loc, date=dt.strftime("%Y-%m-%d"), start_time=st, end_time=et, status=status)
            db.add(bd)
            drive_objs.append(bd)
        db.commit()
        drive1, drive2, drive3, drive4, drive5 = drive_objs

        # ===== 3. DONATIONS (10 total: 6 approved history, 4 pending) =====
        approved = [
            (donor1.id, "Central Lab", "2025-10-12", 450, 14.2, "negative", "negative", "negative", "negative", "Donor tolerated procedure well."),
            (donor1.id, "Kariakoo Market", "2026-01-15", 450, 13.8, "negative", "negative", "negative", "negative", "Standard whole blood donation."),
            (donor2.id, "Central Lab", "2025-11-20", 450, 13.5, "negative", "negative", "negative", "negative", "Routine donation - all clear."),
            (donor3.id, "UDSM Campus", "2025-12-05", 450, 15.1, "negative", "negative", "negative", "negative", "First-time donor, excellent health."),
            (donor4.id, "Muhimbili Hospital", "2026-03-10", 450, 14.0, "negative", "negative", "negative", "negative", "Donor met all criteria."),
            (donor5.id, "Central Lab", "2026-04-15", 450, 13.2, "negative", "negative", "negative", "negative", "Routine donation."),
        ]
        pending = [
            (donor1.id, "Kariakoo Market", today - timedelta(days=1), 450),
            (donor2.id, "Central Lab", today - timedelta(days=1), 450),
            (donor3.id, "Central Lab", today, 450),
            (donor4.id, "Muhimbili Hospital", today - timedelta(days=2), 450),
        ]

        don_ids = []
        for did, loc, dt, vol, hb, hiv, hb_b, hb_c, syph, notes in approved:
            d = Donation(donor_id=did, location=loc, date=dt, volume_ml=vol, status="approved", hemoglobin=hb, hiv_status=hiv, hepatitis_b=hb_b, hepatitis_c=hb_c, syphilis=syph, technician_notes=notes)
            db.add(d)
            don_ids.append(d)
        for did, loc, dt, vol in pending:
            d = Donation(donor_id=did, location=loc, date=dt.strftime("%Y-%m-%d"), volume_ml=vol, status="pending_test")
            db.add(d)
            don_ids.append(d)
        db.commit()
        don1, don2, don3, don4, don5, don6 = don_ids[:6]

        # ===== 4. INVENTORY (12 bags across multiple blood types) =====
        inv_data = [
            (don1.id, "O+", "whole_blood", 450, today + timedelta(days=15), "available", "Muhimbili National Hospital"),
            (don2.id, "O+", "whole_blood", 450, today + timedelta(days=32), "available", "Muhimbili National Hospital"),
            (don1.id, "O+", "red_cells", 250, today + timedelta(days=20), "available", "Muhimbili National Hospital"),
            (don2.id, "O+", "plasma", 200, today + timedelta(days=365), "available", "Muhimbili National Hospital"),
            (don3.id, "A-", "whole_blood", 450, today + timedelta(days=12), "available", "Muhimbili National Hospital"),
            (don4.id, "AB+", "whole_blood", 450, today + timedelta(days=28), "available", "Muhimbili National Hospital"),
            (don5.id, "B+", "whole_blood", 450, today + timedelta(days=25), "available", "Aga Khan Hospital"),
            (don6.id, "O-", "whole_blood", 450, today + timedelta(days=18), "available", "Muhimbili National Hospital"),
            (don2.id, "O+", "whole_blood", 450, today + timedelta(days=8), "available", "Hindu Mandal Hospital"),
            (don1.id, "O+", "platelets", 300, today + timedelta(days=5), "available", "Muhimbili National Hospital"),
            (don3.id, "A-", "whole_blood", 450, today + timedelta(days=22), "available", "Muhimbili National Hospital"),
            (don5.id, "B+", "whole_blood", 450, today + timedelta(days=14), "available", "Muhimbili National Hospital"),
        ]
        inv_objs = []
        for don_id, bt, ct, vol, exp, status, fac in inv_data:
            inv = InventoryItem(donation_id=don_id, blood_type=bt, component_type=ct, volume_ml=vol, expiry_date=exp.strftime("%Y-%m-%d"), status=status, facility_name=fac)
            db.add(inv)
            inv_objs.append(inv)
        db.commit()
        inv1, inv2, *_ = inv_objs

        # ===== 5. BLOOD REQUESTS (5 from Tanzanian hospitals) =====
        reqs = [
            ("Muhimbili National Hospital", "O+", "whole_blood", 5, 1, "emergency", "pending", today - timedelta(days=1)),
            ("Aga Khan Hospital, Dar es Salaam", "A-", "whole_blood", 3, 0, "urgent", "pending", today),
            ("Hindu Mandal Hospital", "B+", "whole_blood", 2, 1, "normal", "pending", today - timedelta(days=2)),
            ("Bugando Medical Centre", "O-", "whole_blood", 4, 0, "urgent", "pending", today - timedelta(hours=6)),
            ("Kilimanjaro Christian Medical Centre", "O+", "whole_blood", 6, 2, "emergency", "pending", today - timedelta(days=1)),
        ]
        for fac, bt, ct, need, filled, urg, status, created in reqs:
            r = BloodRequest(facility_name=fac, blood_type=bt, component_type=ct, units_needed=need, units_fulfilled=filled, urgency=urg, status=status, created_at=created.strftime("%Y-%m-%d"))
            db.add(r)
        db.commit()

        # ===== 6. TRANSFERS (2 pending, 1 completed, 1 rejected) =====
        transfers = [
            (str(inv1.id), "Muhimbili National Hospital", "Aga Khan Hospital", "pending_approval", today - timedelta(hours=4)),
            (str(inv2.id), "Muhimbili National Hospital", "Hindu Mandal Hospital", "pending_approval", today - timedelta(hours=2)),
            ("3,4", "Muhimbili National Hospital", "Hindu Mandal Hospital", "completed", today - timedelta(days=3)),
            ("5", "Muhimbili National Hospital", "Bugando Medical Centre", "rejected", today - timedelta(days=7)),
        ]
        for bid, src, dst, status, created in transfers:
            t = Transfer(blood_unit_ids=bid, source_facility=src, destination_facility=dst, status=status, created_at=created.strftime("%Y-%m-%d %H:%M:%S"))
            db.add(t)
        db.commit()

        # ===== 7. NOTIFICATIONS (10 for various users) =====
        notifs = [
            (donor1.id, "Sasa unastahili kutoa damu tena. Panga miadi yako leo!", today - timedelta(days=2), False),
            (donor1.id, "Mchango wako wa tarehe 2026-01-15 umesindikwa na kutumika katika Hospitali ya Muhimbili.", today - timedelta(days=10), True),
            (donor2.id, "Dharura: Damu yako ya aina A- inahitajika sana. Tafadhali jiandike kuchangia.", today - timedelta(days=1), False),
            (donor3.id, "Asante kwa mchango wako wa AB+. Umeendana na mgonjwa anayehitaji.", today - timedelta(days=5), True),
            (donor4.id, "Kampeni ya kuchangia damu Muhimbili Jumamosi hii. Weka nafasi yako sasa!", today - timedelta(days=3), False),
            (donor5.id, "Mchango wako wa damu umeokoa maisha 3. Asante kwa kuwa shujaa!", today - timedelta(days=7), True),
            (donor1.id, "[TAHADHARISHA YA KANDA] Uhaba wa damu O+ Dar es Salaam.", today - timedelta(hours=12), False),
            (donor6.id, "Karibu BDMS! Panga mchango wako wa kwanza na anza kuokoa maisha.", today - timedelta(days=1), False),
            (donor2.id, "[TAHADHARISHA YA KANDA] Uhaba wa damu A- Hospitali ya Muhimbili.", today - timedelta(hours=6), False),
            (donor4.id, "Damu yako ya aina O- ni muhimu. Fikiria kuchangia mara kwa mara.", today - timedelta(days=4), False),
        ]
        for uid, msg, created, read in notifs:
            n = Notification(user_id=uid, message=msg, created_at=created.strftime("%Y-%m-%d %H:%M:%S"), is_read=read)
            db.add(n)
        db.commit()

        print("Database seeded successfully with enhanced Tanzania-focused data!")
        print(f"  - {len(donors)} donors, 4 staff users")
        print(f"  - {len(drives)} blood drives")
        print(f"  - {len(approved)+len(pending)} donations ({len(approved)} approved, {len(pending)} pending)")
        print(f"  - {len(inv_data)} inventory items")
        print(f"  - {len(reqs)} hospital blood requests")
        print(f"  - {len(transfers)} transfers")
        print(f"  - {len(notifs)} notifications")

    except Exception as e:
        print(f"Error seeding database: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
