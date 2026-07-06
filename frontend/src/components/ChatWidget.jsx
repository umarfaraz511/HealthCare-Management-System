import { useState, useRef, useEffect } from "react";
import { api } from "../api";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm the FARAZE Assistant. Ask me how to create a patient profile, add a disease, upload a report, or find your Patient ID.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.post("/api/chat/ask", { message: text });
      setMessages((m) => [...m, { role: "assistant", content: res.data.reply }]);
    } catch (e) {
      const detail =
        e.response?.data?.detail ||
        "The assistant is unavailable right now. Please check the GROQ_API_KEY setup on the server.";
      setMessages((m) => [...m, { role: "assistant", content: detail }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="no-print" style={{ position: "fixed", right: 20, bottom: 20, zIndex: 200 }}>
      {open && (
        <div
          style={{
            width: "min(340px, 88vw)",
            height: 440,
            background: "#fff",
            borderRadius: 14,
            boxShadow: "0 8px 32px rgba(11,61,66,0.25)",
            border: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            marginBottom: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              background: "var(--teal-900)",
              color: "#fff",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>FARAZE Assistant</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>
                Here to help you use the system
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", color: "#fff", fontSize: 18 }}
              aria-label="Close chat"
            >
              ×
            </button>
          </div>

          <div
            ref={scrollRef}
            style={{ flex: 1, overflowY: "auto", padding: "12px 14px", background: "var(--bg)" }}
          >
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    maxWidth: "82%",
                    padding: "9px 12px",
                    borderRadius: 12,
                    fontSize: 13.5,
                    lineHeight: 1.45,
                    background: m.role === "user" ? "var(--accent)" : "#fff",
                    color: m.role === "user" ? "#fff" : "var(--text)",
                    border: m.role === "user" ? "none" : "1px solid var(--border)",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>Assistant is typing…</div>
            )}
          </div>

          <div style={{ padding: 10, borderTop: "1px solid var(--border)", display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask a question..."
              style={{
                flex: 1,
                border: "1.5px solid var(--border)",
                borderRadius: 8,
                padding: "9px 10px",
                fontSize: 13.5,
                outline: "none",
              }}
            />
            <button className="btn btn-accent" onClick={send} disabled={loading} style={{ padding: "9px 14px" }}>
              Send
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="btn"
        style={{
          background: "var(--accent)",
          color: "#fff",
          borderRadius: 999,
          width: 56,
          height: 56,
          padding: 0,
          fontSize: 22,
          boxShadow: "0 6px 20px rgba(46,139,119,0.4)",
        }}
        aria-label="Open assistant"
      >
        {open ? "×" : "💬"}
      </button>
    </div>
  );
}
