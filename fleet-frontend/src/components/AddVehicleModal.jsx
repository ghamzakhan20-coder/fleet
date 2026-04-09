import { useState } from "react";

const C = { primary: "#2563eb", border: "#e2e8f0", text: "#0f172a", textMuted: "#64748b", danger: "#dc2626" };

export default function AddVehicleModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ deviceId: "", model: "", numberPlate: "", driverId: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await onAdd(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add vehicle.");
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, placeholder, type = "text") => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: C.text, display: "block", marginBottom: 5 }}>{label}</label>
      <input
        type={type} value={form[key]} placeholder={placeholder}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        style={{ width: "100%", padding: "9px 12px", border: `1px solid ${C.border}`, borderRadius: 7, fontSize: 13, color: C.text, outline: "none", boxSizing: "border-box" }}
      />
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "white", borderRadius: 14, padding: "28px 28px", width: 420, boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0 }}>Add New Vehicle</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: C.textMuted, lineHeight: 1 }}>×</button>
        </div>

        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 7, padding: "9px 12px", fontSize: 13, color: C.danger, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {field("Device ID", "deviceId", "ESP32-001")}
          {field("Vehicle Model", "model", "Toyota Hilux 2022")}
          {field("Number Plate", "numberPlate", "KHI-1234")}
          {field("Driver ID (optional)", "driverId", "MongoDB ObjectId")}

          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button type="button" onClick={onClose}
              style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${C.border}`, background: "white", fontSize: 13, cursor: "pointer", color: C.textMuted, fontWeight: 500 }}>
              Cancel
            </button>
            <button type="submit" disabled={loading}
              style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: loading ? "#93c5fd" : C.primary, color: "white", fontSize: 13, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Adding..." : "Add Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
