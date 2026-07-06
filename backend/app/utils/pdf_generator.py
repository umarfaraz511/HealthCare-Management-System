import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GENERATED_DIR = os.path.join(BASE_DIR, "uploads", "generated")
os.makedirs(GENERATED_DIR, exist_ok=True)

BRAND_TEAL = colors.HexColor("#0B3D42")
BRAND_ACCENT = colors.HexColor("#2E8B77")


def _timing_str(morning, afternoon, evening):
    parts = []
    if morning:
        parts.append("Morning")
    if afternoon:
        parts.append("Afternoon")
    if evening:
        parts.append("Evening")
    return " • ".join(parts) if parts else "As directed"


def generate_prescription_pdf(data: dict) -> str:
    """data: {patient, visit, medications, diseases, doctor_notes}"""
    filename = f"prescription_{data['patient']['patient_code']}_{data['visit']['id']}.pdf"
    path = os.path.join(GENERATED_DIR, filename)

    doc = SimpleDocTemplate(path, pagesize=A4, topMargin=20 * mm, bottomMargin=20 * mm,
                             leftMargin=18 * mm, rightMargin=18 * mm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("Title2", parent=styles["Heading1"], textColor=BRAND_TEAL, fontSize=20, spaceAfter=2)
    sub_style = ParagraphStyle("Sub", parent=styles["Normal"], textColor=colors.HexColor("#4A5A5C"), fontSize=10)
    section_style = ParagraphStyle("Section", parent=styles["Heading2"], textColor=BRAND_ACCENT, fontSize=13, spaceBefore=14, spaceAfter=6)
    normal = styles["Normal"]

    elements = []
    elements.append(Paragraph("FARAZE HealthCare Management System", title_style))
    elements.append(Paragraph("Patient Prescription & Visit Summary", sub_style))
    elements.append(Spacer(1, 6))
    elements.append(HRFlowable(width="100%", color=BRAND_TEAL, thickness=1.2))
    elements.append(Spacer(1, 10))

    p = data["patient"]
    v = data["visit"]
    patient_table = Table(
        [
            ["Patient ID", p["patient_code"], "Visit Date", v["visit_date"]],
            ["Name", p["full_name"], "Age / Gender", f"{p['age']} / {p['gender']}"],
            ["Father Name", p["father_name"], "Contact", p["contact_number"]],
            ["ID Card No.", p["id_card_number"], "Registered On", p["registered_date"]],
        ],
        colWidths=[75, 155, 85, 155],
    )
    patient_table.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 9.5),
        ("TEXTCOLOR", (0, 0), (0, -1), BRAND_TEAL),
        ("TEXTCOLOR", (2, 0), (2, -1), BRAND_TEAL),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("LINEBELOW", (0, 0), (-1, -1), 0.3, colors.HexColor("#DDE4E4")),
    ]))
    elements.append(patient_table)

    if data.get("diseases"):
        elements.append(Paragraph("Diagnosed Conditions", section_style))
        elements.append(Paragraph(", ".join(data["diseases"]), normal))

    elements.append(Paragraph("Prescribed Medication", section_style))
    med_rows = [["Medicine", "Dosage", "Timing", "Instructions"]]
    for m in data["medications"]:
        med_rows.append([
            m["medicine_name"],
            m.get("dosage") or "-",
            _timing_str(m["morning"], m["afternoon"], m["evening"]),
            m.get("instructions") or "-",
        ])
    if len(med_rows) == 1:
        med_rows.append(["No active medication prescribed", "-", "-", "-"])

    med_table = Table(med_rows, colWidths=[130, 70, 130, 140])
    med_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BRAND_TEAL),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9.5),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#DDE4E4")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F4F8F7")]),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(med_table)

    if data.get("doctor_notes"):
        elements.append(Paragraph("Doctor's Notes", section_style))
        elements.append(Paragraph(data["doctor_notes"], normal))

    elements.append(Spacer(1, 30))
    elements.append(HRFlowable(width="100%", color=colors.HexColor("#DDE4E4"), thickness=0.6))
    elements.append(Spacer(1, 6))
    elements.append(Paragraph("Doctor's Signature: ____________________________", normal))
    elements.append(Paragraph(f"Issued via FARAZE HealthCare Management System", sub_style))

    doc.build(elements)
    return path


def generate_prescription_docx(data: dict) -> str:
    filename = f"prescription_{data['patient']['patient_code']}_{data['visit']['id']}.docx"
    path = os.path.join(GENERATED_DIR, filename)

    document = Document()

    title = document.add_heading("FARAZE HealthCare Management System", level=1)
    for run in title.runs:
        run.font.color.rgb = RGBColor(0x0B, 0x3D, 0x42)
    sub = document.add_paragraph("Patient Prescription & Visit Summary")
    sub.runs[0].font.size = Pt(11)
    sub.runs[0].font.color.rgb = RGBColor(0x4A, 0x5A, 0x5C)

    document.add_paragraph("")
    p = data["patient"]
    v = data["visit"]

    table = document.add_table(rows=4, cols=4)
    table.style = "Light Grid Accent 1"
    cells = table.rows
    cells[0].cells[0].text = "Patient ID"
    cells[0].cells[1].text = p["patient_code"]
    cells[0].cells[2].text = "Visit Date"
    cells[0].cells[3].text = str(v["visit_date"])
    cells[1].cells[0].text = "Name"
    cells[1].cells[1].text = p["full_name"]
    cells[1].cells[2].text = "Age / Gender"
    cells[1].cells[3].text = f"{p['age']} / {p['gender']}"
    cells[2].cells[0].text = "Father Name"
    cells[2].cells[1].text = p["father_name"]
    cells[2].cells[2].text = "Contact"
    cells[2].cells[3].text = p["contact_number"]
    cells[3].cells[0].text = "ID Card No."
    cells[3].cells[1].text = p["id_card_number"]
    cells[3].cells[2].text = "Registered On"
    cells[3].cells[3].text = str(p["registered_date"])

    if data.get("diseases"):
        document.add_heading("Diagnosed Conditions", level=2)
        document.add_paragraph(", ".join(data["diseases"]))

    document.add_heading("Prescribed Medication", level=2)
    med_table = document.add_table(rows=1, cols=4)
    med_table.style = "Light Grid Accent 1"
    hdr = med_table.rows[0].cells
    hdr[0].text, hdr[1].text, hdr[2].text, hdr[3].text = "Medicine", "Dosage", "Timing", "Instructions"

    meds = data["medications"] or []
    if not meds:
        row = med_table.add_row().cells
        row[0].text = "No active medication prescribed"
        row[1].text = row[2].text = row[3].text = "-"
    else:
        for m in meds:
            row = med_table.add_row().cells
            row[0].text = m["medicine_name"]
            row[1].text = m.get("dosage") or "-"
            row[2].text = _timing_str(m["morning"], m["afternoon"], m["evening"])
            row[3].text = m.get("instructions") or "-"

    if data.get("doctor_notes"):
        document.add_heading("Doctor's Notes", level=2)
        document.add_paragraph(data["doctor_notes"])

    document.add_paragraph("")
    document.add_paragraph("Doctor's Signature: ____________________________")
    footer = document.add_paragraph("Issued via FARAZE HealthCare Management System")
    footer.alignment = WD_ALIGN_PARAGRAPH.LEFT

    document.save(path)
    return path
