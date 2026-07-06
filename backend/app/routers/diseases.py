from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/diseases", tags=["diseases"])


@router.get("", response_model=list[schemas.DiseaseOut])
def list_diseases(search: str = "", db: Session = Depends(get_db)):
    query = db.query(models.Disease)
    if search:
        query = query.filter(models.Disease.name.ilike(f"%{search}%"))
    return query.order_by(models.Disease.name).all()


@router.post("", response_model=schemas.DiseaseOut)
def add_custom_disease(payload: schemas.DiseaseCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Disease).filter(models.Disease.name.ilike(payload.name)).first()
    if existing:
        return existing
    disease = models.Disease(name=payload.name, category=payload.category or "Other", is_custom=True)
    db.add(disease)
    db.commit()
    db.refresh(disease)
    return disease


@router.get("/{disease_id}/requirements", response_model=list[schemas.DiseaseRequirementOut])
def get_requirements(disease_id: int, db: Session = Depends(get_db)):
    disease = db.query(models.Disease).filter(models.Disease.id == disease_id).first()
    if not disease:
        raise HTTPException(status_code=404, detail="Disease not found.")
    return disease.requirements


@router.post("/assign")
def assign_disease_to_patient(payload: schemas.AssignDiseaseIn, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    disease_id = payload.disease_id
    if not disease_id and payload.custom_disease_name:
        existing = (
            db.query(models.Disease)
            .filter(models.Disease.name.ilike(payload.custom_disease_name))
            .first()
        )
        if existing:
            disease_id = existing.id
        else:
            new_disease = models.Disease(
                name=payload.custom_disease_name, category="Other", is_custom=True
            )
            db.add(new_disease)
            db.commit()
            db.refresh(new_disease)
            disease_id = new_disease.id

    if not disease_id:
        raise HTTPException(status_code=400, detail="Provide either disease_id or custom_disease_name.")

    already = (
        db.query(models.PatientDisease)
        .filter(
            models.PatientDisease.patient_id == payload.patient_id,
            models.PatientDisease.disease_id == disease_id,
        )
        .first()
    )
    if already:
        return {"message": "Disease already linked to this patient.", "patient_disease_id": already.id}

    link = models.PatientDisease(
        patient_id=payload.patient_id,
        disease_id=disease_id,
        diagnosed_date=datetime.utcnow(),
        notes=payload.notes,
    )
    db.add(link)
    db.commit()
    db.refresh(link)

    disease = db.query(models.Disease).filter(models.Disease.id == disease_id).first()
    return {
        "message": "Disease added to patient profile.",
        "patient_disease_id": link.id,
        "disease": schemas.DiseaseOut.model_validate(disease),
    }
