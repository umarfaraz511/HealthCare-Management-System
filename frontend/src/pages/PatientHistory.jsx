import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, Legend,
} from "recharts";
import { api, fileUrl } from "../api";

const CHART_COLORS = ["#2e8b77", "#c9a227", "#0b3d42", "#b5484d", "#5b8fb9"];

function timingLabel(m) {
  const parts = [];
  if (m.morning) parts.push("Morning");
  if (m.afternoon) parts.push("Afternoon");
  if (m.evening) parts.push("Evening");
  return parts.length ? parts.join(" • ") : "As directed";
}

export default function PatientHistory() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [startingVisit, setStartingVisit] = useState(false);
  const [visitMsg, setVisitMsg] = useState("");

  function load() {
    api
      .get(`/api/patients/${code}/history`)
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load this patient's history."));
  }

  useEffect(load, [code]);

  async function startNewVisit() {
    setStartingVisit(true);
    try {
      await api.post("/api/visits", { patient_id: data.patient.id, reason: "Follow-up Visit" });
      setVisitMsg("New visit recorded with today's date. The doctor can now review and update this patient.");
      load();
    } finally {
      setStartingVisit(false);
    }
  }

  const requirementValues = data?.requirement_values || [];
  const medications = data?.medications || [];
  const visits = data?.visits || [];

  const numericMetrics = useMemo(() => {
    const groups = {};
    requirementValues.forEach((rv) => {
      const num = parseFloat(rv.text_value);
      if (!rv.file_path && rv.text_value && !isNaN(num)) {
        if (!groups[rv.requirement_label]) groups[rv.requirement_label] = [];
        groups[rv.requirement_label].push({
          date: new Date(rv.recorded_date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          value: num,
        });
      }
    });
    return Object.entries(groups).map(([label, points]) => ({ label, points: points.reverse() }));
  }, [requirementValues]);

  const medicationStatusData = useMemo(() => {
    const active = medications.filter((m) => m.is_active).length;
    const replaced = medications.length - active;
    return [
      { name: "Active", count: active },
      { name: "Replaced", count: replaced },
    ];
  }, [medications]);

  const visitStatusData = useMemo(() => {
    const done = visits.filter((v) => v.status === "done").length;
    const pending = visits.length - done;
    return [
      { name: "Completed", count: done },
      { name: "Pending", count: pending },
    ];
  }, [visits]);

  if (error) return <div className="card error-box">{error}</div>;
  if (!data) return <div className="card">Loading history…</div>;

  const { patient, diseases, files } = data;
  const requirement_values = requirementValues;


  return (
    <div>
      <div className="card" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div>
          <div className="eyebrow">Patient ID</div>
          <div className="id-chip" style={{ fontSize: 18 }}>{patient.patient_code}</div>
          <h2 style={{ marginTop: 10 }}>{patient.full_name}</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>
            S/O {patient.father_name} • {patient.age} yrs • {patient.gender} • ID Card {patient.id_card_number} • {patient.contact_number}
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: 12.5 }}>
            Registered on {new Date(patient.registered_date).toLocaleString()}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <button className="btn btn-accent" onClick={startNewVisit} disabled={startingVisit}>
            {startingVisit ? "Recording…" : "Start New Visit"}
          </button>
          <div style={{ marginTop: 10 }}>
            <Link to="/doctor" className="btn btn-outline" style={{ fontSize: 12.5 }}>Go to Doctor Dashboard</Link>
          </div>
        </div>
      </div>

      {visitMsg && <div className="success-box">{visitMsg}</div>}

      <div className="card">
        <div className="eyebrow">Diagnosed Conditions</div>
        <h3 style={{ fontSize: 17 }}>Conditions on File</h3>
        {diseases.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>No conditions recorded yet.</p>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {diseases.map((d) => (
              <span key={d.id} className="badge badge-done" style={{ fontFamily: "var(--font-body)" }}>
                {d.disease_name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="eyebrow">Visit Timeline</div>
        <h3 style={{ fontSize: 17 }}>Visit History</h3>
        <div className="timeline">
          {visits.map((v) => (
            <div key={v.id} className={`timeline-item ${v.status === "pending" ? "is-pending" : ""}`}>
              <div className="timeline-date">{new Date(v.visit_date).toLocaleString()}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <strong>{v.reason}</strong>
                <span className={`badge ${v.status === "pending" ? "badge-pending" : "badge-done"}`}>
                  {v.status}
                </span>
              </div>
              {v.doctor_notes && <p style={{ fontSize: 13.5, color: "var(--text-muted)" }}>{v.doctor_notes}</p>}
              {v.status === "done" && (
                <Link to={`/visit/${v.id}/prescription`} className="btn btn-outline" style={{ fontSize: 12, padding: "6px 12px" }}>
                  View Prescription
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="eyebrow">Health Trends</div>
        <h3 style={{ fontSize: 17 }}>Visit & Medication Overview</h3>
        <div className="grid-2">
          <div className="chart-box">
            <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>
              VISITS
            </div>
            {visits.length === 0 ? (
              <div className="chart-empty">No visits recorded yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={visitStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#5c6f6d" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5c6f6d" }} axisLine={false} tickLine={false} width={26} />
                  <Tooltip contentStyle={{ fontSize: 12.5, borderRadius: 8, border: "1px solid #dde4e4" }} />
                  <Bar dataKey="count" fill="#2e8b77" radius={[6, 6, 0, 0]} barSize={46} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="chart-box">
            <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>
              MEDICATION STATUS
            </div>
            {medications.length === 0 ? (
              <div className="chart-empty">No medication recorded yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={medicationStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#5c6f6d" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5c6f6d" }} axisLine={false} tickLine={false} width={26} />
                  <Tooltip contentStyle={{ fontSize: 12.5, borderRadius: 8, border: "1px solid #dde4e4" }} />
                  <Bar dataKey="count" fill="#c9a227" radius={[6, 6, 0, 0]} barSize={46} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {numericMetrics.length > 0 && (
          <>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-muted)", margin: "18px 0 6px" }}>
              TEST VALUE TRENDS
            </div>
            <div className="grid-2">
              {numericMetrics.map((metric, i) => (
                <div key={metric.label} className="chart-box">
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{metric.label}</div>
                  {metric.points.length < 2 ? (
                    <div className="chart-empty">Need at least 2 readings to plot a trend.<br />Current value: <strong>{metric.points[0]?.value}</strong></div>
                  ) : (
                    <ResponsiveContainer width="100%" height={160}>
                      <LineChart data={metric.points}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f2" />
                        <XAxis dataKey="date" tick={{ fontSize: 11.5, fill: "#5c6f6d" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11.5, fill: "#5c6f6d" }} axisLine={false} tickLine={false} width={30} />
                        <Tooltip contentStyle={{ fontSize: 12.5, borderRadius: 8, border: "1px solid #dde4e4" }} />
                        <Line type="monotone" dataKey="value" stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2.4} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="card">
        <div className="eyebrow">Reports & Test Values</div>
        <h3 style={{ fontSize: 17 }}>Disease-Related Reports</h3>
        {requirement_values.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>No report values submitted yet.</p>
        ) : (
          requirement_values.map((rv) => (
            <div key={rv.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13.5 }}>
              <strong>{rv.requirement_label}:</strong>{" "}
              {rv.file_path ? (
                <a href={fileUrl(rv.file_path)} target="_blank" rel="noreferrer">View File</a>
              ) : (
                rv.text_value || "-"
              )}
              <span style={{ color: "var(--text-muted)", marginLeft: 10, fontSize: 12 }}>
                {new Date(rv.recorded_date).toLocaleDateString()}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <div className="eyebrow">Uploaded Scans & Files</div>
        <h3 style={{ fontSize: 17 }}>MRI, CT Scans, Lab Reports, Videos</h3>
        {files.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>No files uploaded yet.</p>
        ) : (
          files.map((f) => (
            <div key={f.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13.5 }}>
              <strong>{f.file_category}</strong> — {f.original_filename}{" "}
              {f.description && <span style={{ color: "var(--text-muted)" }}>({f.description})</span>}
              <br />
              <a href={fileUrl(f.stored_filename)} target="_blank" rel="noreferrer">Open / Download</a>
              <span style={{ color: "var(--text-muted)", marginLeft: 10, fontSize: 12 }}>
                {new Date(f.uploaded_date).toLocaleDateString()}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <div className="eyebrow">Medication</div>
        <h3 style={{ fontSize: 17 }}>Prescribed Medicine History</h3>
        {medications.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13.5 }}>No medication prescribed yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid var(--border)" }}>
                <th style={{ padding: "8px 6px" }}>Medicine</th>
                <th style={{ padding: "8px 6px" }}>Dosage</th>
                <th style={{ padding: "8px 6px" }}>Timing</th>
                <th style={{ padding: "8px 6px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {medications.map((m) => (
                <tr key={m.id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 6px" }}>{m.medicine_name}</td>
                  <td style={{ padding: "8px 6px" }}>{m.dosage || "-"}</td>
                  <td style={{ padding: "8px 6px" }}>{timingLabel(m)}</td>
                  <td style={{ padding: "8px 6px" }}>
                    <span className={`badge ${m.is_active ? "badge-done" : "badge-pending"}`}>
                      {m.is_active ? "Active" : "Replaced"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
