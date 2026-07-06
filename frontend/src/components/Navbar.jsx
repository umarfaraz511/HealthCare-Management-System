import { Link, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/register", label: "Register Patient" },
  { to: "/lookup", label: "Patient History" },
  { to: "/doctor", label: "Doctor Dashboard" },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <header
      className="no-print"
      style={{
        background: "var(--teal-900)",
        color: "#fff",
        borderBottom: "3px solid var(--gold)",
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Link
          to="/"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontFamily: "var(--font-display)",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "-0.01em",
            display: "flex",
            alignItems: "baseline",
            gap: 8,
          }}
        >
          FARAZE
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 12,
              fontWeight: 500,
              color: "rgba(255,255,255,0.75)",
              letterSpacing: "0.03em",
            }}
          >
            HealthCare Management System
          </span>
        </Link>

        <nav style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  color: active ? "var(--teal-900)" : "#fff",
                  background: active ? "#fff" : "transparent",
                  textDecoration: "none",
                  padding: "8px 14px",
                  borderRadius: 8,
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
