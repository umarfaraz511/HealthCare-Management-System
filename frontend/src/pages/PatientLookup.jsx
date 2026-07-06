import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function PatientLookup() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    if (!code.trim()) return;
    setChecking(true);
    try {
      await api.get(`/api/patients/${code.trim()}`);
      navigate(`/patient/${code.trim()}/history`);
    } catch {
      setError("No patient found with that ID. Please double-check and try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
      <div className="eyebrow">Returning Patient</div>
      <h2>Look Up Patient History</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
        Enter the Patient ID given at registration (for example, FHC-000001) to view
        the complete history — conditions, reports, uploaded scans, and medication.
      </p>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSearch}>
        <div className="field">
          <label>Patient ID</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. FHC-000001"
            style={{ fontFamily: "var(--font-mono)" }}
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={checking}>
          {checking ? "Searching…" : "View History"}
        </button>
      </form>
    </div>
  );
}
