from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.auth import router as auth_router
from routes.donor import router as donor_router
from routes.lab_manager import router as lab_manager_router
from routes.lab_tech import router as lab_tech_router
from routes.zonal import router as zonal_router
from routes.prediction import router as prediction_router
from routes.doctor import router as doctor_router
from database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Lifeline BDMS API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(donor_router, prefix="/api/donor", tags=["donor"])
app.include_router(lab_manager_router, prefix="/api/lab-manager", tags=["lab-manager"])
app.include_router(lab_tech_router, prefix="/api/lab-tech", tags=["lab-tech"])
app.include_router(zonal_router, prefix="/api/zonal", tags=["zonal"])
app.include_router(prediction_router, prefix="/api/prediction", tags=["prediction"])
app.include_router(doctor_router, prefix="/api/doctor", tags=["doctor"])

@app.get("/")
async def root():
    return {"message": "Welcome to Lifeline Blood Donation Management System API", "status": "active"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
