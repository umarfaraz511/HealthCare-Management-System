import os
import shutil
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime

from .. import models
from ..database import get_db

router = APIRouter(prefix="/api/requirement-values", tags=["requirement-values"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/submit")
async def submit_requirement_value(
    patient_id: int = Form(...),
    visit_id: int | None = Form(None),
    requirement_id: int = Form(...),
    text_value: str = Form(""),
    file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    requirement = (
        db.query(models.DiseaseRequirement)
        .filter(models.DiseaseRequirement.id == requirement_id)
        .first()
    )
    if not requirement:
        raise HTTPException(status_code=404, detail="Requirement not found.")

    stored_path = None
    if file and file.filename:
        ext = os.path.splitext(file.filename)[1].lower()
        stored_name = f"{patient.patient_code}_{uuid.uuid4().hex[:10]}{ext}"
        dest_path = os.path.join(UPLOAD_DIR, stored_name)
        with open(dest_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        stored_path = stored_name

    record = models.RequirementValue(
        patient_id=patient_id,
        visit_id=visit_id,
        requirement_id=requirement_id,
        text_value=text_value or None,
        file_path=stored_path,
        recorded_date=datetime.utcnow(),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "requirement_label": requirement.label,
        "text_value": record.text_value,
        "file_path": record.file_path,
        "recorded_date": record.recorded_date,
    }
