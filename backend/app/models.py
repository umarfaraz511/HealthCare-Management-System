from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Date
)
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    patient_code = Column(String, unique=True, index=True, nullable=False)  # e.g. FHC-000001
    full_name = Column(String, nullable=False)
    father_name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    id_card_number = Column(String, nullable=False)
    contact_number = Column(String, nullable=False)
    registered_date = Column(DateTime, default=datetime.utcnow)

    visits = relationship("Visit", back_populates="patient", cascade="all, delete-orphan")
    patient_diseases = relationship("PatientDisease", back_populates="patient", cascade="all, delete-orphan")
    medications = relationship("Medication", back_populates="patient", cascade="all, delete-orphan")
    files = relationship("MedicalFile", back_populates="patient", cascade="all, delete-orphan")
    requirement_values = relationship("RequirementValue", back_populates="patient", cascade="all, delete-orphan")


class Visit(Base):
    __tablename__ = "visits"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    visit_date = Column(DateTime, default=datetime.utcnow)
    reason = Column(String, nullable=True)
    status = Column(String, default="pending")  # pending | done
    doctor_notes = Column(Text, nullable=True)
    completed_date = Column(DateTime, nullable=True)

    patient = relationship("Patient", back_populates="visits")
    medications = relationship("Medication", back_populates="visit")
    requirement_values = relationship("RequirementValue", back_populates="visit")
    files = relationship("MedicalFile", back_populates="visit")


class Disease(Base):
    __tablename__ = "diseases"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    category = Column(String, nullable=True)
    is_custom = Column(Boolean, default=False)

    requirements = relationship("DiseaseRequirement", back_populates="disease", cascade="all, delete-orphan")


class DiseaseRequirement(Base):
    """Template of what needs to be filled/uploaded for a given disease, e.g. ECG report for heart disease."""
    __tablename__ = "disease_requirements"

    id = Column(Integer, primary_key=True, index=True)
    disease_id = Column(Integer, ForeignKey("diseases.id"), nullable=False)
    label = Column(String, nullable=False)  # e.g. "ECG Report"
    field_type = Column(String, default="file")  # file | text | number | date
    is_required = Column(Boolean, default=True)

    disease = relationship("Disease", back_populates="requirements")


class PatientDisease(Base):
    __tablename__ = "patient_diseases"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    disease_id = Column(Integer, ForeignKey("diseases.id"), nullable=False)
    diagnosed_date = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, nullable=True)

    patient = relationship("Patient", back_populates="patient_diseases")
    disease = relationship("Disease")


class RequirementValue(Base):
    """Actual filled value/report for a disease requirement, tied to a visit."""
    __tablename__ = "requirement_values"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    visit_id = Column(Integer, ForeignKey("visits.id"), nullable=True)
    requirement_id = Column(Integer, ForeignKey("disease_requirements.id"), nullable=False)
    text_value = Column(Text, nullable=True)
    file_path = Column(String, nullable=True)
    recorded_date = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="requirement_values")
    visit = relationship("Visit", back_populates="requirement_values")
    requirement = relationship("DiseaseRequirement")


class MedicalFile(Base):
    """General uploads: MRI, CT scan, X-ray images, lab report scans, videos, etc."""
    __tablename__ = "medical_files"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    visit_id = Column(Integer, ForeignKey("visits.id"), nullable=True)
    original_filename = Column(String, nullable=False)
    stored_filename = Column(String, nullable=False)
    file_category = Column(String, nullable=True)  # MRI | CT Scan | X-Ray | Lab Report | Video | Other
    description = Column(String, nullable=True)
    uploaded_date = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="files")
    visit = relationship("Visit", back_populates="files")


class Medication(Base):
    __tablename__ = "medications"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    visit_id = Column(Integer, ForeignKey("visits.id"), nullable=True)
    medicine_name = Column(String, nullable=False)
    dosage = Column(String, nullable=True)  # e.g. "500mg"
    morning = Column(Boolean, default=False)
    afternoon = Column(Boolean, default=False)
    evening = Column(Boolean, default=False)
    instructions = Column(String, nullable=True)  # e.g. "After meal"
    start_date = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    replaced_by_id = Column(Integer, ForeignKey("medications.id"), nullable=True)

    patient = relationship("Patient", back_populates="medications")
    visit = relationship("Visit", back_populates="medications")
