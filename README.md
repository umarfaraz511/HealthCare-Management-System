# FARAZE HealthCare Management System
<img width="960" height="442" alt="p1" src="https://github.com/user-attachments/assets/b8cd62fd-d221-417a-9186-a69102495ae4" />
<img width="959" height="437" alt="p2" src="https://github.com/user-attachments/assets/19f37998-7fb1-4e26-8c67-d4478ecb57ed" />
<img width="958" height="448" alt="P3" src="https://github.com/user-attachments/assets/aa195458-faa0-4fdf-a236-2122e6dfabce" />

<img width="960" height="440" alt="P4" src="https://github.com/user-attachments/assets/f90093cc-16ca-48fc-82de-4fa2c7da83b8" />
<img width="959" height="443" alt="P5" src="https://github.com/user-attachments/assets/1bcb40f8-a3a8-465a-9265-5a4cec937a3d" />

A full patient records system: patient registration with a unique Patient ID,
disease-driven dynamic report forms, scan/file uploads (MRI, CT, X-Ray, lab
reports, video), an AI assistant (Groq), and a doctor workflow that ends in a
prescription you can print (Ctrl+P) or download as PDF/Word.

## Project layout

```
faraze-healthcare/
  backend/     FastAPI + SQLite API
  frontend/    React (Vite) app
```

## 1. Backend setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then edit .env and paste your Groq API key
uvicorn app.main:app --reload --port 8000
```

The API runs at `http://127.0.0.1:8000`. Interactive docs at
`http://127.0.0.1:8000/docs`. A `faraze.db` SQLite file is created
automatically on first run, and the master disease list is seeded automatically.
Uploaded files are stored in `backend/uploads/`.

### Getting a Groq API key
Sign up at https://console.groq.com, create an API key, and put it in
`backend/.env` as `GROQ_API_KEY=...`. The AI assistant chat widget won't work
until this is set (everything else in the app works without it).

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://127.0.0.1:5173` and talks to the backend at
`http://127.0.0.1:8000` by default. To point it at a different backend URL,
create a `.env` file in `frontend/` with:

```
VITE_API_BASE=http://your-backend-address:8000
```

## How it's organized

- **Patient registration** (`/register`) — captures name, father's name, age,
  gender, ID card number, and contact number. A unique Patient ID
  (e.g. `FHC-000001`) and the registration date are generated automatically.
- **Disease & reports setup** (`/patient/:code/setup`) — search or manually add
  a disease; the system shows exactly which reports/tests that condition
  needs (e.g. ECG report for heart disease) and lets you fill or upload each
  one. A general upload section handles MRI, CT scan, X-ray, lab reports, and
  videos in image/PDF/Word/video formats.
- **Patient history lookup** (`/lookup` → `/patient/:code/history`) — enter
  the Patient ID to see the full timeline of visits, conditions, reports,
  files, and medication history. A "Start New Visit" button records a new
  visit with today's date for a returning patient.
- **Doctor dashboard** (`/doctor`) — doctor enters the Patient ID, reviews the
  full history, adds/edits/replaces medicine with morning/afternoon/evening
  dosage timing, and clicks "Mark Done" to finalize the visit.
- **Prescription** (`/visit/:id/prescription`) — a clean, print-ready page.
  Ctrl+P (or the on-screen Print button) prints it directly through the
  browser, and it can also be downloaded as PDF or Word (.docx).
- **AI Assistant** — a floating chat widget (bottom-right, on every page)
  that answers "how do I..." questions about using the system, powered by
  Groq. It's built to never give medical diagnoses or dosing advice.

## Notes

- The master disease list (Heart, Kidney, Diabetes, Liver, Respiratory,
  Neurological, Orthopedic, General) is seeded automatically with its typical
  required reports. You can still add any custom disease, and any custom
  requirement can be filed as a general upload.
- Every date is recorded automatically: `registered_date` on the patient,
  `visit_date` per visit, `recorded_date` per report/test value, and
  `uploaded_date` per file — nothing needs to be entered manually.
- Old medicine is never deleted when it's replaced — it's kept in history
  and marked "Replaced" so the full medication trail stays intact.
