from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


# ---------- Patient ----------
class PatientCreate(BaseModel):
    full_name: str
    father_name: str
    age: int
    gender: str
    id_card_number: str
    contact_number: str


class PatientOut(BaseModel):
    id: int
    patient_code: str
    full_name: str
    father_name: str
    age: int
    gender: str
    id_card_number: str
    contact_number: str
    registered_date: datetime

    class Config:
        from_attributes = True


# ---------- Disease ----------
class DiseaseCreate(BaseModel):
    name: str
    category: Optional[str] = None
    is_custom: bool = False


class DiseaseRequirementOut(BaseModel):
    id: int
    label: str
    field_type: str
    is_required: bool

    class Config:
        from_attributes = True


class DiseaseOut(BaseModel):
    id: int
    name: str
    category: Optional[str]
    is_custom: bool
    requirements: List[DiseaseRequirementOut] = []

    class Config:
        from_attributes = True


class AssignDiseaseIn(BaseModel):
    patient_id: int
    disease_id: Optional[int] = None
    custom_disease_name: Optional[str] = None
    notes: Optional[str] = None


# ---------- Visit ----------
class VisitCreate(BaseModel):
    patient_id: int
    reason: Optional[str] = None


class VisitOut(BaseModel):
    id: int
    patient_id: int
    visit_date: datetime
    reason: Optional[str]
    status: str
    doctor_notes: Optional[str]
    completed_date: Optional[datetime]

    class Config:
        from_attributes = True


class VisitCompleteIn(BaseModel):
    doctor_notes: Optional[str] = None


# ---------- Requirement Value ----------
class RequirementValueIn(BaseModel):
    patient_id: int
    visit_id: Optional[int] = None
    requirement_id: int
    text_value: Optional[str] = None


# ---------- Medication ----------
class MedicationCreate(BaseModel):
    patient_id: int
    visit_id: Optional[int] = None
    medicine_name: str
    dosage: Optional[str] = None
    morning: bool = False
    afternoon: bool = False
    evening: bool = False
    instructions: Optional[str] = None


class MedicationOut(BaseModel):
    id: int
    patient_id: int
    visit_id: Optional[int]
    medicine_name: str
    dosage: Optional[str]
    morning: bool
    afternoon: bool
    evening: bool
    instructions: Optional[str]
    start_date: datetime
    is_active: bool
    replaced_by_id: Optional[int]

    class Config:
        from_attributes = True


class MedicationUpdate(BaseModel):
    medicine_name: Optional[str] = None
    dosage: Optional[str] = None
    morning: Optional[bool] = None
    afternoon: Optional[bool] = None
    evening: Optional[bool] = None
    instructions: Optional[str] = None
    is_active: Optional[bool] = None


# ---------- Chat ----------
class ChatIn(BaseModel):
    message: str
    context: Optional[str] = None
