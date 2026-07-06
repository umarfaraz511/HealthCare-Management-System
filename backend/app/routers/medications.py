from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/medications", tags=["medications"])


@router.post("", response_model=schemas.MedicationOut)
def add_medication(payload: schemas.MedicationCreate, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    medication = models.Medication(
        patient_id=payload.patient_id,
        visit_id=payload.visit_id,
        medicine_name=payload.medicine_name,
        dosage=payload.dosage,
        morning=payload.morning,
        afternoon=payload.afternoon,
        evening=payload.evening,
        instructions=payload.instructions,
        start_date=datetime.utcnow(),
        is_active=True,
    )
    db.add(medication)
    db.commit()
    db.refresh(medication)
    return medication


@router.put("/{medication_id}", response_model=schemas.MedicationOut)
def update_medication(medication_id: int, payload: schemas.MedicationUpdate, db: Session = Depends(get_db)):
    """Doctor edits an existing medicine (e.g. change dose or timing) without losing history."""
    medication = db.query(models.Medication).filter(models.Medication.id == medication_id).first()
    if not medication:
        raise HTTPException(status_code=404, detail="Medication not found.")

    data = payload.dict(exclude_unset=True)
    for key, value in data.items():
        setattr(medication, key, value)

    db.commit()
    db.refresh(medication)
    return medication


@router.post("/{medication_id}/replace", response_model=schemas.MedicationOut)
def replace_medication(medication_id: int, payload: schemas.MedicationCreate, db: Session = Depends(get_db)):
    """Doctor decides the medicine needs to change entirely - old one is archived
    (kept in history, marked inactive) and a new medicine record is created and linked."""
    old = db.query(models.Medication).filter(models.Medication.id == medication_id).first()
    if not old:
        raise HTTPException(status_code=404, detail="Medication not found.")

    new_med = models.Medication(
        patient_id=payload.patient_id,
        visit_id=payload.visit_id,
        medicine_name=payload.medicine_name,
        dosage=payload.dosage,
        morning=payload.morning,
        afternoon=payload.afternoon,
        evening=payload.evening,
        instructions=payload.instructions,
        start_date=datetime.utcnow(),
        is_active=True,
    )
    db.add(new_med)
    db.flush()

    old.is_active = False
    old.replaced_by_id = new_med.id

    db.commit()
    db.refresh(new_med)
    return new_med


@router.get("/patient/{patient_id}", response_model=list[schemas.MedicationOut])
def get_patient_medications(patient_id: int, active_only: bool = False, db: Session = Depends(get_db)):
    query = db.query(models.Medication).filter(models.Medication.patient_id == patient_id)
    if active_only:
        query = query.filter(models.Medication.is_active == True)  # noqa: E712
    return query.order_by(models.Medication.start_date.desc()).all()


@router.delete("/{medication_id}")
def delete_medication(medication_id: int, db: Session = Depends(get_db)):
    medication = db.query(models.Medication).filter(models.Medication.id == medication_id).first()
    if not medication:
        raise HTTPException(status_code=404, detail="Medication not found.")
    db.delete(medication)
    db.commit()
    return {"message": "Medication removed."}
