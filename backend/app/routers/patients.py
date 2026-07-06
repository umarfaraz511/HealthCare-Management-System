from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/patients", tags=["patients"])


def generate_patient_code(db: Session) -> str:
    count = db.query(models.Patient).count() + 1
    return f"FHC-{count:06d}"


@router.post("", response_model=schemas.PatientOut)
def create_patient(payload: schemas.PatientCreate, db: Session = Depends(get_db)):
    code = generate_patient_code(db)
    # ensure uniqueness even if patients were deleted before
    while db.query(models.Patient).filter(models.Patient.patient_code == code).first():
        code = f"{code}-A"

    patient = models.Patient(
        patient_code=code,
        full_name=payload.full_name,
        father_name=payload.father_name,
        age=payload.age,
        gender=payload.gender,
        id_card_number=payload.id_card_number,
        contact_number=payload.contact_number,
        registered_date=datetime.utcnow(),
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)

    # first registration also counts as the first visit
    visit = models.Visit(patient_id=patient.id, reason="Initial Registration", status="pending")
    db.add(visit)
    db.commit()

    return patient


@router.get("/{patient_code}", response_model=schemas.PatientOut)
def get_patient(patient_code: str, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.patient_code == patient_code).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found. Check the ID and try again.")
    return patient


@router.get("/{patient_code}/history")
def get_patient_history(patient_code: str, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.patient_code == patient_code).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found. Check the ID and try again.")

    diseases = (
        db.query(models.PatientDisease)
        .filter(models.PatientDisease.patient_id == patient.id)
        .all()
    )
    visits = (
        db.query(models.Visit)
        .filter(models.Visit.patient_id == patient.id)
        .order_by(models.Visit.visit_date.desc())
        .all()
    )
    medications = (
        db.query(models.Medication)
        .filter(models.Medication.patient_id == patient.id)
        .order_by(models.Medication.start_date.desc())
        .all()
    )
    files = (
        db.query(models.MedicalFile)
        .filter(models.MedicalFile.patient_id == patient.id)
        .order_by(models.MedicalFile.uploaded_date.desc())
        .all()
    )
    requirement_values = (
        db.query(models.RequirementValue)
        .filter(models.RequirementValue.patient_id == patient.id)
        .order_by(models.RequirementValue.recorded_date.desc())
        .all()
    )

    return {
        "patient": schemas.PatientOut.model_validate(patient),
        "diseases": [
            {
                "id": pd.id,
                "disease_id": pd.disease_id,
                "disease_name": pd.disease.name,
                "diagnosed_date": pd.diagnosed_date,
                "notes": pd.notes,
            }
            for pd in diseases
        ],
        "visits": [schemas.VisitOut.model_validate(v) for v in visits],
        "medications": [schemas.MedicationOut.model_validate(m) for m in medications],
        "files": [
            {
                "id": f.id,
                "visit_id": f.visit_id,
                "original_filename": f.original_filename,
                "stored_filename": f.stored_filename,
                "file_category": f.file_category,
                "description": f.description,
                "uploaded_date": f.uploaded_date,
            }
            for f in files
        ],
        "requirement_values": [
            {
                "id": rv.id,
                "visit_id": rv.visit_id,
                "requirement_id": rv.requirement_id,
                "requirement_label": rv.requirement.label,
                "text_value": rv.text_value,
                "file_path": rv.file_path,
                "recorded_date": rv.recorded_date,
            }
            for rv in requirement_values
        ],
    }


@router.get("")
def list_patients(db: Session = Depends(get_db)):
    patients = db.query(models.Patient).order_by(models.Patient.registered_date.desc()).all()
    return [schemas.PatientOut.model_validate(p) for p in patients]
