import sys
sys.path.insert(0, ".")

from sqlalchemy import create_engine, text
from database import Base
from models import User, BloodDrive, Donation, InventoryItem, BloodRequest, Transfer, Notification

SQLITE_URL = "sqlite:///./bdms.db"
MYSQL_URL = "mysql+pymysql://root@localhost/bdms?charset=utf8mb4"

sqlite_engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
mysql_engine = create_engine(MYSQL_URL)

print("Creating MySQL tables...")
Base.metadata.create_all(bind=mysql_engine)
print("Tables created successfully.")

models = [User, BloodDrive, Donation, InventoryItem, BloodRequest, Transfer, Notification]

with sqlite_engine.connect() as sqlite_conn:
    with mysql_engine.begin() as mysql_conn:
        for model in models:
            table = model.__table__
            table_name = table.name

            rows = sqlite_conn.execute(table.select()).mappings().all()
            if not rows:
                print(f"  {table_name}: 0 rows (skipping)")
                continue

            dicts = [dict(row) for row in rows]
            mysql_conn.execute(table.insert(), dicts)

            count = mysql_conn.execute(text(f"SELECT COUNT(*) FROM {table_name}")).scalar()
            print(f"  {table_name}: {count} rows migrated")

sqlite_engine.dispose()
mysql_engine.dispose()

print("\nMigration complete!")
