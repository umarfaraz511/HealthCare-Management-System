from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.responses import FileResponse

from .. import models
from ..database import get_db
from ..utils.pdf_generator import generate_prescription_pdf, generate_prescription_docx

router = APIRouter(prefix="/api/prescriptions", tags=["prescriptions"])


def _build_prescription_data(visit_id: int, db: Session) -> dict:
    visit = db.query(models.Visit).filter(models.Visit.id == visit_id).first()
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found.")

    patient = visit.patient

    medications = (
        db.query(models.Medication)
        .filter(models.Medication.patient_id == patient.id, models.Medication.is_active == True)  # noqa: E712
        .order_by(models.Medication.start_date.desc())
        .all()
    )

    diseases = (
        db.query(models.PatientDisease)
        .filter(models.PatientDisease.patient_id == patient.id)
        .all()
    )

    return {
        "patient": {
            "patient_code": patient.patient_code,
            "full_name": patient.full_name,
            "father_name": patient.father_name,
            "age": patient.age,
            "gender": patient.gender,
            "id_card_number": patient.id_card_number,
            "contact_number": patient.contact_number,
            "registered_date": patient.registered_date.strftime("%d-%b-%Y"),
        },
        "visit": {
            "id": visit.id,
            "visit_date": visit.visit_date.strftime("%d-%b-%Y %I:%M %p"),
            "reason": visit.reason,
            "status": visit.status,
        },
        "diseases": [pd.disease.name for pd in diseases],
        "medications": [
            {
                "medicine_name": m.medicine_name,
                "dosage": m.dosage,
                "morning": m.morning,
                "afternoon": m.afternoon,
                "evening": m.evening,
                "instructions": m.instructions,
            }
            for m in medications
        ],
        "doctor_notes": visit.doctor_notes,
    }


@router.get("/{visit_id}/data")
def get_prescription_data(visit_id: int, db: Session = Depends(get_db)):
    """Returns structured JSON that the frontend renders as a print-ready page (Ctrl+P works natively)."""
    return _build_prescription_data(visit_id, db)


@router.get("/{visit_id}/pdf")
def download_prescription_pdf(visit_id: int, db: Session = Depends(get_db)):
    data = _build_prescription_data(visit_id, db)
    path = generate_prescription_pdf(data)
    filename = f"Prescription_{data['patient']['patient_code']}.pdf"
    return FileResponse(path, filename=filename, media_type="application/pdf")


@router.get("/{visit_id}/docx")
def download_prescription_docx(visit_id: int, db: Session = Depends(get_db)):
    data = _build_prescription_data(visit_id, db)
    path = generate_prescription_docx(data)
    filename = f"Prescription_{data['patient']['patient_code']}.docx"
    return FileResponse(
        path,
        filename=filename,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    )
