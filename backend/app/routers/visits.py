from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/visits", tags=["visits"])


@router.post("", response_model=schemas.VisitOut)
def create_visit(payload: schemas.VisitCreate, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == payload.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    visit = models.Visit(
        patient_id=payload.patient_id,
        reason=payload.reason or "Follow-up Visit",
        status="pending",
        visit_date=datetime.utcnow(),
    )
    db.add(visit)
    db.commit()
    db.refresh(visit)
    return visit


@router.get("/{visit_id}", response_model=schemas.VisitOut)
def get_visit(visit_id: int, db: Session = Depends(get_db)):
    visit = db.query(models.Visit).filter(models.Visit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")
    return visit


@router.post("/{visit_id}/complete", response_model=schemas.VisitOut)
def complete_visit(visit_id: int, payload: schemas.VisitCompleteIn, db: Session = Depends(get_db)):
    """Doctor clicks 'Done' after reviewing history - marks visit complete and
    locks in the notes that will appear on the printable/downloadable prescription."""
    visit = db.query(models.Visit).filter(models.Visit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")

    visit.status = "done"
    visit.doctor_notes = payload.doctor_notes
    visit.completed_date = datetime.utcnow()
    db.commit()
    db.refresh(visit)
    return visit


@router.get("/pending/list")
def list_pending_visits(db: Session = Depends(get_db)):
    visits = (
        db.query(models.Visit)
        .filter(models.Visit.status == "pending")
        .order_by(models.Visit.visit_date.desc())
        .all()
    )
    result = []
    for v in visits:
        result.append({
            "id": v.id,
            "patient_id": v.patient_id,
            "patient_code": v.patient.patient_code,
            "patient_name": v.patient.full_name,
            "visit_date": v.visit_date,
            "reason": v.reason,
        })
    return result
