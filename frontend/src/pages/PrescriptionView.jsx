import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, API_BASE } from "../api";

function timingLabel(m) {
  const parts = [];
  if (m.morning) parts.push("Morning");
  if (m.afternoon) parts.push("Afternoon");
  if (m.evening) parts.push("Evening");
  return parts.length ? parts.join(" • ") : "As directed";
}

export default function PrescriptionView() {
  const { visitId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/api/prescriptions/${visitId}/data`)
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load the prescription for this visit."));
  }, [visitId]);

  if (error) return <div className="card error-box">{error}</div>;
  if (!data) return <div className="card">Loading prescription…</div>;

  return (
    <div>
      <div className="no-print" style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={() => window.print()}>🖨 Print (Ctrl+P)</button>
        <a className="btn btn-accent" href={`${API_BASE}/api/prescriptions/${visitId}/pdf`}>Download PDF</a>
        <a className="btn btn-outline" href={`${API_BASE}/api/prescriptions/${visitId}/docx`}>Download Word (.docx)</a>
      </div>

      <div className="card print-page" style={{ maxWidth: 780, margin: "0 auto", padding: 36 }}>
        <div style={{ borderBottom: "2px solid var(--teal-900)", paddingBottom: 14, marginBottom: 20 }}>
          <h1 style={{ fontSize: 24, marginBottom: 2 }}>FARAZE HealthCare Management System</h1>
          <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Patient Prescription & Visit Summary</div>
        </div>

        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13.5 }}>
            <div><strong>Patient ID:</strong> <span style={{ fontFamily: "var(--font-mono)" }}>{data.patient.patient_code}</span></div>
            <div><strong>Name:</strong> {data.patient.full_name}</div>
            <div><strong>Father's Name:</strong> {data.patient.father_name}</div>
            <div><strong>ID Card No.:</strong> {data.patient.id_card_number}</div>
          </div>
          <div style={{ fontSize: 13.5 }}>
            <div><strong>Visit Date:</strong> {data.visit.visit_date}</div>
            <div><strong>Age / Gender:</strong> {data.patient.age} / {data.patient.gender}</div>
            <div><strong>Contact:</strong> {data.patient.contact_number}</div>
            <div><strong>Registered On:</strong> {data.patient.registered_date}</div>
          </div>
        </div>

        {data.diseases.length > 0 && (
          <>
            <h3 style={{ fontSize: 15 }}>Diagnosed Conditions</h3>
            <p style={{ fontSize: 13.5 }}>{data.diseases.join(", ")}</p>
          </>
        )}

        <h3 style={{ fontSize: 15 }}>Prescribed Medication</h3>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, marginBottom: 16 }}>
          <thead>
            <tr style={{ background: "var(--teal-900)", color: "#fff" }}>
              <th style={{ padding: "8px 10px", textAlign: "left" }}>Medicine</th>
              <th style={{ padding: "8px 10px", textAlign: "left" }}>Dosage</th>
              <th style={{ padding: "8px 10px", textAlign: "left" }}>Timing</th>
              <th style={{ padding: "8px 10px", textAlign: "left" }}>Instructions</th>
            </tr>
          </thead>
          <tbody>
            {data.medications.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: "8px 10px" }}>No active medication prescribed.</td></tr>
            ) : (
              data.medications.map((m, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 10px" }}>{m.medicine_name}</td>
                  <td style={{ padding: "8px 10px" }}>{m.dosage || "-"}</td>
                  <td style={{ padding: "8px 10px" }}>{timingLabel(m)}</td>
                  <td style={{ padding: "8px 10px" }}>{m.instructions || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {data.doctor_notes && (
          <>
            <h3 style={{ fontSize: 15 }}>Doctor's Notes</h3>
            <p style={{ fontSize: 13.5 }}>{data.doctor_notes}</p>
          </>
        )}

        <div style={{ marginTop: 50, borderTop: "1px solid var(--border)", paddingTop: 14, fontSize: 13 }}>
          <div>Doctor's Signature: ____________________________</div>
          <div style={{ color: "var(--text-muted)", marginTop: 6, fontSize: 11.5 }}>
            Issued via FARAZE HealthCare Management System
          </div>
        </div>
      </div>
    </div>
  );
}
