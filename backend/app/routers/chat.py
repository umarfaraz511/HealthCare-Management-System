import os
import httpx
from fastapi import APIRouter, HTTPException

from .. import schemas

router = APIRouter(prefix="/api/chat", tags=["chat"])

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

SYSTEM_PROMPT = (
    "You are the FARAZE HealthCare Management System Assistant. "
    "You help patients and staff use the system: how to create a patient profile, "
    "how to select or search for a disease, how to add a custom disease, how to fill "
    "in required tests/reports for a diagnosed condition, how to upload scans or lab "
    "reports (images, PDFs, videos), how to find their unique Patient ID, and how a "
    "doctor reviews history, prescribes medicine, and generates a downloadable/printable "
    "prescription. Keep answers short, clear, and in plain, friendly language. "
    "You are NOT a doctor: never diagnose conditions or recommend specific medicines or "
    "dosages. If asked for medical diagnosis or treatment advice, kindly explain that a "
    "qualified doctor must make that decision, and redirect back to how to use the system."
)


@router.post("/ask")
async def ask_assistant(payload: schemas.ChatIn):
    if not GROQ_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is not set on the server. Add it to the backend .env file.",
        )

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    if payload.context:
        messages.append({"role": "system", "content": f"Extra context: {payload.context}"})
    messages.append({"role": "user", "content": payload.message})

    async with httpx.AsyncClient(timeout=30) as client:
        try:
            response = await client.post(
                GROQ_URL,
                headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                json={"model": GROQ_MODEL, "messages": messages, "temperature": 0.4},
            )
            response.raise_for_status()
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=502, detail=f"Assistant service error: {e.response.text}")
        except httpx.RequestError:
            raise HTTPException(status_code=502, detail="Could not reach the assistant service.")

    data = response.json()
    reply = data["choices"][0]["message"]["content"]
    return {"reply": reply}
