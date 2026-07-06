import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div>
      <div className="card" style={{ padding: "40px 32px" }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>Patient Records • Since Day One</div>
        <h1 style={{ fontSize: 32, maxWidth: 640 }}>
          Every visit, every report, every prescription kept in one continuous history.
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: 560, fontSize: 15 }}>
          FARAZE HealthCare Management System gives every patient a unique ID the moment
          their profile is created, and keeps a running record of diagnoses, test reports,
          scans, and medication from that day forward.
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
          <Link to="/register" className="btn btn-primary">Register a New Patient</Link>
          <Link to="/lookup" className="btn btn-outline">Look Up Patient History</Link>
          <Link to="/doctor" className="btn btn-outline">Doctor Dashboard</Link>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="eyebrow">Step 1</div>
          <h3 style={{ fontSize: 17 }}>Create the profile</h3>
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
            Name, father's name, age, gender, ID card number, and contact number. A
            unique Patient ID is generated instantly, along with the registration date.
          </p>
        </div>
        <div className="card">
          <div className="eyebrow">Step 2</div>
          <h3 style={{ fontSize: 17 }}>Select the condition</h3>
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
            Search or pick from the disease list, or add a custom one. The system then
            shows exactly which reports and tests are needed for that condition.
          </p>
        </div>
        <div className="card">
          <div className="eyebrow">Step 3</div>
          <h3 style={{ fontSize: 17 }}>Doctor reviews & prescribes</h3>
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
            The doctor pulls up the full history with just the Patient ID, adds or
            updates medication with dosage timing, and finalizes a printable prescription.
          </p>
        </div>
      </div>
    </div>
  );
}
