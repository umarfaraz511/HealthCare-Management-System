from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from dotenv import load_dotenv

load_dotenv()

from .database import engine, Base, SessionLocal
from . import models
from .seed_data import run_seed
from .routers import patients, diseases, visits, files, requirements, medications, prescriptions, chat

Base.metadata.create_all(bind=engine)

# seed master disease list on first run
db = SessionLocal()
run_seed(db)
db.close()

app = FastAPI(title="FARAZE HealthCare Management System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(os.path.dirname(BASE_DIR), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(patients.router)
app.include_router(diseases.router)
app.include_router(visits.router)
app.include_router(files.router)
app.include_router(requirements.router)
app.include_router(medications.router)
app.include_router(prescriptions.router)
app.include_router(chat.router)


@app.get("/")
def root():
    return {"status": "FARAZE HealthCare Management System API is running."}


@app.get("/api/health")
def health():
    return {"status": "ok"}
