import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

const initialForm = {
  full_name: "",
  father_name: "",
  age: "",
  gender: "",
  id_card_number: "",
  contact_number: "",
};

export default function RegisterPatient() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.full_name || !form.father_name || !form.age || !form.gender || !form.id_card_number || !form.contact_number) {
      setError("Please fill in every field before continuing.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/api/patients", {
        ...form,
        age: parseInt(form.age, 10),
      });
      navigate(`/patient/${res.data.patient_code}/setup`, { state: { justCreated: true } });
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create the profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
      <div className="eyebrow">New Patient</div>
      <h2>Create Patient Profile</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
        A unique Patient ID and today's registration date are recorded automatically
        once you submit this form.
      </p>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid-2">
          <div className="field">
            <label>Patient Full Name</label>
            <input value={form.full_name} onChange={(e) => update("full_name", e.target.value)} placeholder="e.g. Ali Raza" />
          </div>
          <div className="field">
            <label>Father's Name</label>
            <input value={form.father_name} onChange={(e) => update("father_name", e.target.value)} placeholder="e.g. Ahmed Raza" />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Age</label>
            <input type="number" min="0" max="130" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="e.g. 45" />
          </div>
          <div className="field">
            <label>Gender</label>
            <select value={form.gender} onChange={(e) => update("gender", e.target.value)}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>ID Card Number</label>
            <input value={form.id_card_number} onChange={(e) => update("id_card_number", e.target.value)} placeholder="e.g. 35202-1234567-1" />
          </div>
          <div className="field">
            <label>Contact Number</label>
            <input value={form.contact_number} onChange={(e) => update("contact_number", e.target.value)} placeholder="e.g. 0300-1234567" />
          </div>
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting} style={{ marginTop: 8 }}>
          {submitting ? "Creating Profile…" : "Create Profile & Continue"}
        </button>
      </form>
    </div>
  );
}
