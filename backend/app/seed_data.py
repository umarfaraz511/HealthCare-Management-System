"""Seed the database with a starter list of diseases and their related requirements
(reports / tests typically needed). Doctors/patients can still add custom diseases
and custom requirements are not limited to this list."""

from sqlalchemy.orm import Session
from . import models


SEED_DATA = [
    {
        "name": "Heart Disease (Cardiac)",
        "category": "Cardiology",
        "requirements": [
            ("ECG Report", "file"),
            ("Echocardiogram Report", "file"),
            ("Blood Pressure Reading", "text"),
            ("Troponin / Blood Test Report", "file"),
            ("Cholesterol Level (mg/dL)", "number"),
        ],
    },
    {
        "name": "Kidney Disease (Renal)",
        "category": "Nephrology",
        "requirements": [
            ("Kidney Function Test (KFT) Report", "file"),
            ("Creatinine Level (mg/dL)", "number"),
            ("Urine Test Report", "file"),
            ("Ultrasound - Kidney Report", "file"),
        ],
    },
    {
        "name": "Diabetes",
        "category": "Endocrinology",
        "requirements": [
            ("Fasting Blood Sugar (mg/dL)", "number"),
            ("HbA1c Report", "file"),
            ("Random Blood Sugar (mg/dL)", "number"),
        ],
    },
    {
        "name": "Liver Disease (Hepatic)",
        "category": "Hepatology",
        "requirements": [
            ("Liver Function Test (LFT) Report", "file"),
            ("Ultrasound - Liver Report", "file"),
            ("Hepatitis B/C Screening Report", "file"),
        ],
    },
    {
        "name": "Respiratory / Lung Disease",
        "category": "Pulmonology",
        "requirements": [
            ("Chest X-Ray Report", "file"),
            ("Pulmonary Function Test (PFT) Report", "file"),
            ("Oxygen Saturation (SpO2 %)", "number"),
            ("CT Scan - Chest Report", "file"),
        ],
    },
    {
        "name": "Neurological Disorder",
        "category": "Neurology",
        "requirements": [
            ("MRI - Brain Report", "file"),
            ("CT Scan - Brain Report", "file"),
            ("EEG Report", "file"),
        ],
    },
    {
        "name": "Orthopedic / Bone Condition",
        "category": "Orthopedics",
        "requirements": [
            ("X-Ray Report", "file"),
            ("Bone Density (DEXA) Report", "file"),
            ("MRI - Joint Report", "file"),
        ],
    },
    {
        "name": "Thyroid Disorder",
        "category": "Endocrinology",
        "requirements": [
            ("TSH Level (mIU/L)", "number"),
            ("T3 / T4 Report", "file"),
            ("Thyroid Ultrasound Report", "file"),
        ],
    },
    {
        "name": "Cancer / Oncology",
        "category": "Oncology",
        "requirements": [
            ("Biopsy Report", "file"),
            ("CT Scan Report", "file"),
            ("PET Scan Report", "file"),
            ("Tumor Marker Blood Test", "file"),
        ],
    },
    {
        "name": "Skin Disease (Dermatological)",
        "category": "Dermatology",
        "requirements": [
            ("Skin Biopsy Report", "file"),
            ("Allergy Patch Test Report", "file"),
            ("Affected Area Photo", "file"),
        ],
    },
    {
        "name": "Eye Disease (Ophthalmology)",
        "category": "Ophthalmology",
        "requirements": [
            ("Visual Acuity Test", "text"),
            ("Eye Pressure (IOP mmHg)", "number"),
            ("Retina Scan Report", "file"),
        ],
    },
    {
        "name": "ENT Disorder (Ear, Nose, Throat)",
        "category": "ENT",
        "requirements": [
            ("Audiometry (Hearing Test) Report", "file"),
            ("Throat Swab / Culture Report", "file"),
            ("Sinus X-Ray Report", "file"),
        ],
    },
    {
        "name": "Gastrointestinal Disorder",
        "category": "Gastroenterology",
        "requirements": [
            ("Endoscopy Report", "file"),
            ("Colonoscopy Report", "file"),
            ("Stool Test Report", "file"),
            ("Abdominal Ultrasound Report", "file"),
        ],
    },
    {
        "name": "Mental Health Condition",
        "category": "Psychiatry",
        "requirements": [
            ("Psychiatric Evaluation Notes", "text"),
            ("Sleep Pattern Notes", "text"),
        ],
    },
    {
        "name": "Allergy",
        "category": "Immunology",
        "requirements": [
            ("Allergy Panel Blood Test", "file"),
            ("IgE Level (IU/mL)", "number"),
        ],
    },
    {
        "name": "Arthritis / Joint Pain",
        "category": "Rheumatology",
        "requirements": [
            ("Rheumatoid Factor (RF) Test", "file"),
            ("ESR / CRP Inflammation Test", "file"),
            ("X-Ray - Affected Joint", "file"),
        ],
    },
    {
        "name": "Pregnancy / Gynecological",
        "category": "Gynecology",
        "requirements": [
            ("Ultrasound - Pregnancy Report", "file"),
            ("Blood Group & Rh Factor", "text"),
            ("Hemoglobin Level (g/dL)", "number"),
        ],
    },
    {
        "name": "Pediatric Condition",
        "category": "Pediatrics",
        "requirements": [
            ("Growth Chart Notes", "text"),
            ("Vaccination Record", "file"),
            ("Complete Blood Count (CBC) Report", "file"),
        ],
    },
    {
        "name": "General Checkup",
        "category": "General Medicine",
        "requirements": [
            ("Complete Blood Count (CBC) Report", "file"),
            ("Blood Pressure Reading", "text"),
            ("Body Temperature (°F)", "number"),
            ("Weight (kg)", "number"),
        ],
    },
]


def run_seed(db: Session):
    if db.query(models.Disease).count() > 0:
        return  # already seeded

    for entry in SEED_DATA:
        disease = models.Disease(name=entry["name"], category=entry["category"], is_custom=False)
        db.add(disease)
        db.flush()  # get disease.id
        for label, field_type in entry["requirements"]:
            db.add(
                models.DiseaseRequirement(
                    disease_id=disease.id,
                    label=label,
                    field_type=field_type,
                    is_required=True,
                )
            )
    db.commit()
