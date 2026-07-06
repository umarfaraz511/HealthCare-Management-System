import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { api } from "../api";

const FILE_CATEGORIES = ["MRI", "CT Scan", "X-Ray", "Lab Report", "Ultrasound", "Video", "Other"];

export default function SetupProfile() {
  const { code } = useParams();
  const location = useLocation();

  const [patient, setPatient] = useState(null);
  const [loadError, setLoadError] = useState("");

  // disease search/select
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [customName, setCustomName] = useState("");
  const [assignedDiseases, setAssignedDiseases] = useState([]); // [{disease, requirements}]
  const [assignMsg, setAssignMsg] = useState("");

  // general file upload
  const [uploadCategory, setUploadCategory] = useState("MRI");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .get(`/api/patients/${code}`)
      .then((res) => setPatient(res.data))
      .catch(() => setLoadError("Could not find this patient profile."));
  }, [code]);

  const searchDiseases = useCallback((q) => {
    api.get("/api/diseases", { params: { search: q } }).then((res) => setResults(res.data));
  }, []);

  useEffect(() => {
    searchDiseases(query);
  }, [query, searchDiseases]);

  async function selectDisease(disease) {
    if (!patient) return;
    const res = await api.post("/api/diseases/assign", {
      patient_id: patient.id,
      disease_id: disease.id,
    });
    const fullDisease = res.data.disease || disease;
    setAssignedDiseases((prev) =>
      prev.some((d) => d.id === fullDisease.id) ? prev : [...prev, fullDisease]
    );
    setAssignMsg(`"${fullDisease.name}" added to this patient's profile.`);
    setQuery("");
  }

  async function addCustomDisease() {
    if (!customName.trim() || !patient) return;
    const res = await api.post("/api/diseases/assign", {
      patient_id: patient.id,
      custom_disease_name: customName.trim(),
    });
    const fullDisease = res.data.disease;
    setAssignedDiseases((prev) =>
      prev.some((d) => d.id === fullDisease.id) ? prev : [...prev, fullDisease]
    );
    setAssignMsg(`"${fullDisease.name}" added as a custom condition.`);
    setCustomName("");
  }

  async function handleGeneralUpload(e) {
    e.preventDefault();
    if (!uploadFile || !patient) return;
    setUploading(true);
    const data = new FormData();
    data.append("patient_id", patient.id);
    data.append("file_category", uploadCategory);
    data.append("description", uploadDescription);
    data.append("file", uploadFile);
    try {
      const res = await api.post("/api/files/upload", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadedFiles((prev) => [res.data, ...prev]);
      setUploadDescription("");
      setUploadFile(null);
      e.target.reset();
    } finally {
      setUploading(false);
    }
  }

  if (loadError) {
    return <div className="card error-box">{loadError}</div>;
  }
  if (!patient) {
    return <div className="card">Loading patient profile…</div>;
  }

  return (
    <div>
      <div className="card" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <div>
          {location.state?.justCreated && (
            <div className="success-box" style={{ marginBottom: 10 }}>
              Profile created successfully. Please save this Patient ID — it's needed for every future visit.
            </div>
          )}
          <div className="eyebrow">Patient ID</div>
          <div className="id-chip" style={{ fontSize: 18, marginTop: 4 }}>{patient.patient_code}</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 13.5, color: "var(--text-muted)" }}>
          <div><strong style={{ color: "var(--text)" }}>{patient.full_name}</strong></div>
          <div>S/O {patient.father_name} • {patient.age} yrs • {patient.gender}</div>
          <div>Registered {new Date(patient.registered_date).toLocaleDateString()}</div>
        </div>
      </div>

      <div className="card">
        <div className="eyebrow">Step 2</div>
        <h2>Select the Patient's Condition</h2>
        <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
          Search the disease list below, or type your own condition manually if it isn't listed.
        </p>

        {assignMsg && <div className="success-box">{assignMsg}</div>}

        <div className="field">
          <label>Search Disease</label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search, e.g. heart, kidney, diabetes…"
          />
        </div>

        {results.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            {results.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => selectDisease(d)}
                className="btn btn-outline"
                style={{ fontSize: 13 }}
              >
                + {d.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid-2" style={{ alignItems: "end" }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Or add a condition manually</label>
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Type any disease name not in the list"
            />
          </div>
          <button type="button" onClick={addCustomDisease} className="btn btn-primary" style={{ marginBottom: 14, height: 42 }}>
            Add Manually
          </button>
        </div>
      </div>

      {assignedDiseases.map((disease) => (
        <DiseaseRequirementCard key={disease.id} patient={patient} disease={disease} />
      ))}

      <div className="card">
        <div className="eyebrow">Scans & Medical Files</div>
        <h2>Upload MRI, CT Scan, X-Ray or Lab Report</h2>
        <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
          Images (PNG, JPG), PDFs, Word files, and videos are all accepted.
        </p>
        <form onSubmit={handleGeneralUpload}>
          <div className="grid-2">
            <div className="field">
              <label>File Type</label>
              <select value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
                {FILE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Description <span className="hint">(optional)</span></label>
              <input value={uploadDescription} onChange={(e) => setUploadDescription(e.target.value)} placeholder="e.g. Chest MRI - March scan" />
            </div>
          </div>
          <div className="field">
            <label>Choose File</label>
            <input type="file" onChange={(e) => setUploadFile(e.target.files[0])} />
          </div>
          <button className="btn btn-accent" type="submit" disabled={uploading || !uploadFile}>
            {uploading ? "Uploading…" : "Upload File"}
          </button>
        </form>

        {uploadedFiles.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Uploaded This Session</div>
            {uploadedFiles.map((f) => (
              <div key={f.id} style={{ fontSize: 13.5, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                <strong>{f.file_category}</strong> — {f.original_filename}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card" style={{ textAlign: "center" }}>
        <p style={{ marginBottom: 12 }}>Profile setup complete. You can view the full history anytime using the Patient ID above.</p>
        <Link to={`/patient/${patient.patient_code}/history`} className="btn btn-primary">View Full Patient History</Link>
      </div>
    </div>
  );
}

function DiseaseRequirementCard({ patient, disease }) {
  const [values, setValues] = useState({}); // requirement_id -> {text, file}
  const [saved, setSaved] = useState({}); // requirement_id -> true
  const [savingId, setSavingId] = useState(null);

  function updateText(reqId, text) {
    setValues((v) => ({ ...v, [reqId]: { ...(v[reqId] || {}), text } }));
  }
  function updateFile(reqId, file) {
    setValues((v) => ({ ...v, [reqId]: { ...(v[reqId] || {}), file } }));
  }

  async function saveRequirement(req) {
    setSavingId(req.id);
    const entry = values[req.id] || {};
    const data = new FormData();
    data.append("patient_id", patient.id);
    data.append("requirement_id", req.id);
    data.append("text_value", entry.text || "");
    if (entry.file) data.append("file", entry.file);
    try {
      await api.post("/api/requirement-values/submit", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSaved((s) => ({ ...s, [req.id]: true }));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="card">
      <div className="card-title-row">
        <div>
          <div className="eyebrow">{disease.category}</div>
          <h3 style={{ fontSize: 18 }}>{disease.name} — Required Reports</h3>
        </div>
      </div>

      {disease.requirements.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
          No specific reports are pre-defined for this condition. You can still attach files under "Scans & Medical Files" below.
        </p>
      )}

      {disease.requirements.map((req) => (
        <div key={req.id} className="field" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 14 }}>
          <label>
            {req.label} {req.is_required && <span style={{ color: "var(--danger)" }}>*</span>}
            {saved[req.id] && <span style={{ color: "var(--accent-dark)", marginLeft: 8, fontWeight: 600 }}>✓ Saved</span>}
          </label>

          {req.field_type === "file" ? (
            <input type="file" onChange={(e) => updateFile(req.id, e.target.files[0])} />
          ) : (
            <input
              type={req.field_type === "number" ? "number" : "text"}
              placeholder={`Enter ${req.label.toLowerCase()}`}
              onChange={(e) => updateText(req.id, e.target.value)}
            />
          )}

          <button
            type="button"
            className="btn btn-outline"
            style={{ alignSelf: "flex-start", marginTop: 6, fontSize: 12.5, padding: "7px 12px" }}
            onClick={() => saveRequirement(req)}
            disabled={savingId === req.id}
          >
            {savingId === req.id ? "Saving…" : "Save This Report"}
          </button>
        </div>
      ))}
    </div>
  );
}
