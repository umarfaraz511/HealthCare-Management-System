import os
import shutil
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from fastapi.responses import FileResponse
from datetime import datetime

from .. import models
from ..database import get_db

router = APIRouter(prefix="/api/files", tags=["files"])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".tiff",  # images / scans
    ".pdf", ".doc", ".docx",  # reports
    ".mp4", ".mov", ".avi", ".mkv", ".webm",  # videos
    ".dcm",  # DICOM medical imaging
}


@router.post("/upload")
async def upload_file(
    patient_id: int = Form(...),
    visit_id: int | None = Form(None),
    file_category: str = Form("Other"),
    description: str = Form(""),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext}' is not supported. Allowed: images, PDFs, Word docs, videos, DICOM.",
        )

    stored_name = f"{patient.patient_code}_{uuid.uuid4().hex[:10]}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, stored_name)

    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    record = models.MedicalFile(
        patient_id=patient_id,
        visit_id=visit_id,
        original_filename=file.filename,
        stored_filename=stored_name,
        file_category=file_category,
        description=description,
        uploaded_date=datetime.utcnow(),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "original_filename": record.original_filename,
        "stored_filename": record.stored_filename,
        "file_category": record.file_category,
        "uploaded_date": record.uploaded_date,
    }


@router.get("/download/{stored_filename}")
def download_file(stored_filename: str):
    path = os.path.join(UPLOAD_DIR, stored_filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="File not found.")
    return FileResponse(path)


@router.delete("/{file_id}")
def delete_file(file_id: int, db: Session = Depends(get_db)):
    record = db.query(models.MedicalFile).filter(models.MedicalFile.id == file_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="File not found.")
    path = os.path.join(UPLOAD_DIR, record.stored_filename)
    if os.path.exists(path):
        os.remove(path)
    db.delete(record)
    db.commit()
    return {"message": "File removed."}
