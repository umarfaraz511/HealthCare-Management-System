import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

function timingLabel(m) {
  const parts = [];
  if (m.morning) parts.push("Morning");
  if (m.afternoon) parts.push("Afternoon");
  if (m.evening) parts.push("Evening");
  return parts.length ? parts.join(" • ") : "As directed";
}

export default function DoctorDashboard() {
  const [code, setCode] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingVisits, setPendingVisits] = useState([]);
  const [selectedVisitId, setSelectedVisitId] = useState(null);

  const [medForm, setMedForm] = useState({ medicine_name: "", dosage: "", morning: false, afternoon: false, evening: false, instructions: "" });
  const [replacingId, setReplacingId] = useState(null);

  const [doctorNotes, setDoctorNotes] = useState("");
  const [completing, setCompleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/api/visits/pending/list").then((res) => setPendingVisits(res.data)).catch(() => {});
  }, [data]);

  async function loadPatient(patientCode) {
    setError("");
    setLoading(true);
    try {
      const res = await api.get(`/api/patients/${patientCode}/history`);
      setData(res.data);
      const pendingVisit = res.data.visits.find((v) => v.status === "pending");
      setSelectedVisitId(pendingVisit ? pendingVisit.id : res.data.visits[0]?.id || null);
    } catch {
      setError("No patient found with that ID.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    if (code.trim()) loadPatient(code.trim());
  }

  async function submitMedication(e) {
    e.preventDefault();
    if (!medForm.medicine_name.trim()) return;
    const payload = {
      patient_id: data.patient.id,
      visit_id: selectedVisitId,
      ...medForm,
    };
    if (replacingId) {
      await api.post(`/api/medications/${replacingId}/replace`, payload);
    } else {
      await api.post("/api/medications", payload);
    }
    setMedForm({ medicine_name: "", dosage: "", morning: false, afternoon: false, evening: false, instructions: "" });
    setReplacingId(null);
    loadPatient(data.patient.patient_code);
  }

  function startReplace(m) {
    setReplacingId(m.id);
    setMedForm({
      medicine_name: m.medicine_name,
      dosage: m.dosage || "",
      morning: m.morning,
      afternoon: m.afternoon,
      evening: m.evening,
      instructions: m.instructions || "",
    });
  }

  async function completeVisit() {
    if (!selectedVisitId) return;
    setCompleting(true);
    try {
      await api.post(`/api/visits/${selectedVisitId}/complete`, { doctor_notes: doctorNotes });
      navigate(`/visit/${selectedVisitId}/prescription`);
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div>
      <div className="card">
        <div className="eyebrow">Doctor Side</div>
        <h2>Doctor Dashboard</h2>
        <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
          Enter the patient's ID to pull up their complete history, update medication, and finalize the visit.
        </p>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter Patient ID, e.g. FHC-000001"
            style={{
              flex: 1,
              minWidth: 220,
              padding: "10px 12px",
              border: "1.5px solid var(--border)",
              borderRadius: 8,
              fontFamily: "var(--font-mono)",
            }}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Loading…" : "Load Patient"}
          </button>
        </form>
        {error && <div className="error-box" style={{ marginTop: 12 }}>{error}</div>}
      </div>

      {pendingVisits.length > 0 && !data && (
        <div className="card">
          <div className="eyebrow">Waiting Room</div>
          <h3 style={{ fontSize: 16 }}>Pending Visits</h3>
          {pendingVisits.map((v) => (
            <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13.5 }}>
              <span>
                <strong style={{ fontFamily: "var(--font-mono)" }}>{v.patient_code}</strong> — {v.patient_name} • {v.reason}
              </span>
              <button className="btn btn-outline" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => loadPatient(v.patient_code)}>
                Open
              </button>
            </div>
          ))}
        </div>
      )}

      {data && (
        <>
          <div className="card">
            <div className="card-title-row">
              <div>
                <div className="id-chip">{data.patient.patient_code}</div>
                <h2 style={{ marginTop: 8 }}>{data.patient.full_name}</h2>
                <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
                  S/O {data.patient.father_name} • {data.patient.age} yrs • {data.patient.gender} • {data.patient.contact_number}
                </p>
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: 6 }}>Conditions</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "flex-end" }}>
                  {data.diseases.map((d) => (
                    <span key={d.id} className="badge badge-done" style={{ fontFamily: "var(--font-body)" }}>{d.disease_name}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="field">
              <label>Visit Being Reviewed</label>
              <select value={selectedVisitId || ""} onChange={(e) => setSelectedVisitId(Number(e.target.value))}>
                {data.visits.map((v) => (
                  <option key={v.id} value={v.id}>
                    {new Date(v.visit_date).toLocaleString()} — {v.reason} ({v.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="card">
            <div className="eyebrow">Reports on File</div>
            <h3 style={{ fontSize: 16 }}>Test Values & Reports</h3>
            {data.requirement_values.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>No reports submitted yet.</p>
            ) : (
              data.requirement_values.map((rv) => (
                <div key={rv.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 13.5 }}>
                  <strong>{rv.requirement_label}:</strong>{" "}
                  {rv.file_path ? <a href={`${api.defaults.baseURL}/uploads/${rv.file_path}`} target="_blank" rel="noreferrer">View File</a> : (rv.text_value || "-")}
                </div>
              ))
            )}
          </div>

          <div className="card">
            <div className="eyebrow">Medication Management</div>
            <h3 style={{ fontSize: 16 }}>Current & Past Medicine</h3>
            {data.medications.length === 0 && <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>No medication on record yet.</p>}
            {data.medications.map((m) => (
              <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13.5 }}>
                <div>
                  <strong>{m.medicine_name}</strong> {m.dosage && `(${m.dosage})`} — {timingLabel(m)}
                  {m.instructions && <div style={{ color: "var(--text-muted)", fontSize: 12.5 }}>{m.instructions}</div>}
                  <span className={`badge ${m.is_active ? "badge-done" : "badge-pending"}`} style={{ marginTop: 4 }}>
                    {m.is_active ? "Active" : "Replaced"}
                  </span>
                </div>
                {m.is_active && (
                  <button className="btn btn-outline" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => startReplace(m)}>
                    Change Medicine
                  </button>
                )}
              </div>
            ))}

            <h4 style={{ marginTop: 18, fontSize: 14.5 }}>
              {replacingId ? "Replace With New Medicine" : "Add New Medicine"}
            </h4>
            <form onSubmit={submitMedication}>
              <div className="grid-2">
                <div className="field">
                  <label>Medicine Name</label>
                  <input value={medForm.medicine_name} onChange={(e) => setMedForm((f) => ({ ...f, medicine_name: e.target.value }))} placeholder="e.g. Atorvastatin" />
                </div>
                <div className="field">
                  <label>Dosage</label>
                  <input value={medForm.dosage} onChange={(e) => setMedForm((f) => ({ ...f, dosage: e.target.value }))} placeholder="e.g. 20mg" />
                </div>
              </div>
              <div className="field">
                <label>Timing</label>
                <div style={{ display: "flex", gap: 18 }}>
                  {["morning", "afternoon", "evening"].map((slot) => (
                    <label key={slot} style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 500, fontSize: 13.5 }}>
                      <input
                        type="checkbox"
                        checked={medForm[slot]}
                        onChange={(e) => setMedForm((f) => ({ ...f, [slot]: e.target.checked }))}
                      />
                      {slot.charAt(0).toUpperCase() + slot.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Instructions <span className="hint">(optional)</span></label>
                <input value={medForm.instructions} onChange={(e) => setMedForm((f) => ({ ...f, instructions: e.target.value }))} placeholder="e.g. After meal" />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-accent" type="submit">
                  {replacingId ? "Save Replacement" : "Add Medicine"}
                </button>
                {replacingId && (
                  <button type="button" className="btn btn-outline" onClick={() => { setReplacingId(null); setMedForm({ medicine_name: "", dosage: "", morning: false, afternoon: false, evening: false, instructions: "" }); }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="card">
            <div className="eyebrow">Finalize Visit</div>
            <h3 style={{ fontSize: 16 }}>Complete Review & Generate Prescription</h3>
            <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
              Once you're done reviewing the history and medication above, add any notes and mark this visit as complete.
              A printable prescription (downloadable as PDF or Word) will be generated automatically.
            </p>
            <div className="field">
              <label>Doctor's Notes</label>
              <textarea value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} placeholder="e.g. Patient stable, review again in 2 weeks." />
            </div>
            <button className="btn btn-primary" onClick={completeVisit} disabled={completing || !selectedVisitId}>
              {completing ? "Finalizing…" : "✓ Mark Done & Generate Prescription"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
