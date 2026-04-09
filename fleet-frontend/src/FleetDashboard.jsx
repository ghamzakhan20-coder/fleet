import { useState, useEffect, useRef } from "react";

const COLORS = {
  primary: "#2563eb",
  primaryLight: "#eff6ff",
  primaryDark: "#1e40af",
  bg: "#f0f4f8",
  surface: "#ffffff",
  surfaceAlt: "#f8fafc",
  border: "#e2e8f0",
  text: "#0f172a",
  textMuted: "#64748b",
  textLight: "#94a3b8",
  success: "#16a34a",
  successLight: "#f0fdf4",
  warning: "#d97706",
  warningLight: "#fffbeb",
  danger: "#dc2626",
  dangerLight: "#fef2f2",
  sidebar: "#0f172a",
  sidebarText: "#94a3b8",
  sidebarActive: "#2563eb",
};

const mockVehicles = [
  { id: "V001", name: "Toyota Hilux", plate: "KHI-1234", driver: "Ahmed Raza", status: "moving", speed: 67, fuel: 78, engine: "ON", lat: 24.8721, lng: 67.0311 },
  { id: "V002", name: "Honda City", plate: "KHI-5678", driver: "Sara Khan", status: "idle", speed: 0, fuel: 45, engine: "IDLE", lat: 24.8607, lng: 67.0011 },
  { id: "V003", name: "Suzuki Carry", plate: "KHI-9012", driver: "Bilal Ahmed", status: "stopped", speed: 0, fuel: 22, engine: "OFF", lat: 24.8850, lng: 67.0450 },
  { id: "V004", name: "Toyota Corolla", plate: "KHI-3456", driver: "Zara Ali", status: "moving", speed: 43, fuel: 91, engine: "ON", lat: 24.8500, lng: 66.9900 },
];

const mockTrips = [
  { id: "T001", vehicle: "Toyota Hilux", driver: "Ahmed Raza", start: "Saddar", end: "Gulshan", distance: "12.4 km", duration: "28 min", date: "Today, 10:30 AM", status: "completed" },
  { id: "T002", vehicle: "Honda City", driver: "Sara Khan", start: "DHA", end: "Clifton", distance: "8.7 km", duration: "19 min", date: "Today, 09:15 AM", status: "completed" },
  { id: "T003", vehicle: "Toyota Corolla", driver: "Zara Ali", start: "Korangi", end: "Malir", distance: "5.2 km", duration: "—", date: "Today, 11:00 AM", status: "ongoing" },
  { id: "T004", vehicle: "Suzuki Carry", driver: "Bilal Ahmed", start: "SITE", end: "Orangi", distance: "15.1 km", duration: "41 min", date: "Yesterday, 3:00 PM", status: "completed" },
];

const mockAlerts = [
  { id: 1, type: "danger", vehicle: "Suzuki Carry", msg: "Low fuel — 22% remaining", time: "5 min ago" },
  { id: 2, type: "warning", vehicle: "Toyota Hilux", msg: "Overspeed detected — 87 km/h in 60 zone", time: "12 min ago" },
  { id: 3, type: "warning", vehicle: "Honda City", msg: "Engine idle for 25+ minutes", time: "30 min ago" },
  { id: 4, type: "danger", vehicle: "Suzuki Carry", msg: "DTC Code: P0301 — Engine misfire", time: "1 hr ago" },
];

const gpsHistory = [
  { lat: 24.8607, lng: 67.0011, speed: 45, time: "11:00" },
  { lat: 24.8650, lng: 67.0080, speed: 62, time: "11:05" },
  { lat: 24.8700, lng: 67.0150, speed: 71, time: "11:10" },
  { lat: 24.8721, lng: 67.0311, speed: 67, time: "11:15" },
];

function StatusBadge({ status }) {
  const cfg = {
    moving: { bg: "#dcfce7", color: "#15803d", label: "Moving" },
    idle: { bg: "#fef9c3", color: "#a16207", label: "Idle" },
    stopped: { bg: "#fee2e2", color: "#b91c1c", label: "Stopped" },
    completed: { bg: "#dcfce7", color: "#15803d", label: "Completed" },
    ongoing: { bg: "#dbeafe", color: "#1d4ed8", label: "Ongoing" },
  };
  const c = cfg[status] || cfg.stopped;
  return (
    <span style={{ background: c.bg, color: c.color, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, letterSpacing: 0.3 }}>
      {c.label}
    </span>
  );
}

function AlertIcon({ type }) {
  return (
    <div style={{ width: 32, height: 32, borderRadius: "50%", background: type === "danger" ? COLORS.dangerLight : COLORS.warningLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={type === "danger" ? COLORS.danger : COLORS.warning} strokeWidth="2.5" strokeLinecap="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    </div>
  );
}

function Sidebar({ active, setActive, collapsed }) {
  const items = [
    { id: "dashboard", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { id: "vehicles", label: "Vehicles", icon: "M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10h10zM13 8h4l3 5v3h-7V8z" },
    { id: "tracking", label: "Live Tracking", icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" },
    { id: "trips", label: "Trip History", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
    { id: "alerts", label: "Alerts", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" },
  ];

  return (
    <div style={{ width: collapsed ? 64 : 220, background: COLORS.sidebar, height: "100vh", display: "flex", flexDirection: "column", transition: "width 0.25s ease", flexShrink: 0, position: "relative" }}>
      <div style={{ padding: collapsed ? "20px 16px" : "20px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, background: COLORS.primary, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
            <path d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10h10zM13 8h4l3 5v3h-7V8z" />
          </svg>
        </div>
        {!collapsed && <span style={{ color: "white", fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>FleetELD</span>}
      </div>
      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {items.map(item => (
          <button key={item.id} onClick={() => setActive(item.id)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "10px 16px" : "10px 14px", borderRadius: 8, border: "none", background: active === item.id ? "rgba(37,99,235,0.2)" : "transparent", cursor: "pointer", marginBottom: 2, transition: "background 0.15s", justifyContent: collapsed ? "center" : "flex-start" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={active === item.id ? "#60a5fa" : COLORS.sidebarText} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d={item.icon} />
            </svg>
            {!collapsed && <span style={{ color: active === item.id ? "#60a5fa" : COLORS.sidebarText, fontSize: 13.5, fontWeight: active === item.id ? 600 : 400 }}>{item.label}</span>}
            {!collapsed && item.id === "alerts" && <span style={{ marginLeft: "auto", background: COLORS.danger, color: "white", fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 10 }}>4</span>}
          </button>
        ))}
      </nav>
      <div style={{ padding: collapsed ? "16px" : "16px 20px", borderTop: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "white", flexShrink: 0 }}>AK</div>
        {!collapsed && (
          <div>
            <div style={{ color: "white", fontSize: 13, fontWeight: 600 }}>Ali Khan</div>
            <div style={{ color: COLORS.sidebarText, fontSize: 11 }}>Fleet Owner</div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon, color }) {
  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px", display: "flex", alignItems: "flex-start", gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text, lineHeight: 1.2 }}>{value}</div>
        <div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 2 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: color, marginTop: 4, fontWeight: 500 }}>{sub}</div>}
      </div>
    </div>
  );
}

function MiniMap({ vehicles, selected }) {
  const vehicle = vehicles.find(v => v.id === selected) || vehicles[0];
  const dots = vehicles.map(v => ({
    ...v,
    x: ((v.lng - 66.95) / 0.15) * 100,
    y: 100 - ((v.lat - 24.83) / 0.08) * 100,
  }));

  return (
    <div style={{ background: "#e8f0fe", borderRadius: 10, overflow: "hidden", position: "relative", height: 220 }}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#c7d7fc" strokeWidth="0.3" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="#dde8fe" />
        <rect width="100" height="100" fill="url(#grid)" />
        <path d="M 20 50 Q 40 30 60 50 T 90 40" stroke="#b8caf8" strokeWidth="1.5" fill="none" />
        <path d="M 10 70 L 90 70" stroke="#b8caf8" strokeWidth="1" />
        <path d="M 50 10 L 50 90" stroke="#b8caf8" strokeWidth="1" />
        {dots.map(v => (
          <g key={v.id}>
            <circle cx={v.x} cy={v.y} r="3.5" fill={v.status === "moving" ? "#16a34a" : v.status === "idle" ? "#d97706" : "#dc2626"} />
            <circle cx={v.x} cy={v.y} r="6" fill={v.status === "moving" ? "#16a34a" : v.status === "idle" ? "#d97706" : "#dc2626"} fillOpacity="0.2" />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", top: 10, right: 10, background: "white", borderRadius: 8, padding: "6px 10px", fontSize: 11, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#16a34a", display: "inline-block" }} /> <span style={{ color: COLORS.textMuted }}>Moving</span>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#d97706", display: "inline-block" }} /> <span style={{ color: COLORS.textMuted }}>Idle</span>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#dc2626", display: "inline-block" }} /> <span style={{ color: COLORS.textMuted }}>Off</span>
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(255,255,255,0.9)", borderRadius: 6, padding: "4px 8px", fontSize: 10, color: COLORS.textMuted }}>
        Karachi Fleet Map
      </div>
    </div>
  );
}

function DashboardPage({ vehicles }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <StatCard label="Total Vehicles" value="4" sub="2 moving now" icon="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10h10zM13 8h4l3 5v3h-7V8z" color={COLORS.primary} />
        <StatCard label="Active Trips" value="2" sub="Today" icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" color={COLORS.success} />
        <StatCard label="Alerts" value="4" sub="2 critical" icon="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" color={COLORS.danger} />
        <StatCard label="Distance Today" value="41.4 km" sub="All vehicles" icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" color={COLORS.warning} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: COLORS.text, marginBottom: 14 }}>Fleet Map</div>
          <MiniMap vehicles={vehicles} selected="V001" />
        </div>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: COLORS.text, marginBottom: 14 }}>Recent Alerts</div>
          {mockAlerts.slice(0, 3).map(alert => (
            <div key={alert.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
              <AlertIcon type={alert.type} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{alert.msg}</div>
                <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 2 }}>{alert.vehicle} · {alert.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px" }}>
        <div style={{ fontWeight: 600, fontSize: 14, color: COLORS.text, marginBottom: 14 }}>Vehicle Status</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
              {["Vehicle", "Driver", "Speed", "Fuel", "Engine", "Status"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 12, color: COLORS.textMuted, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vehicles.map(v => (
              <tr key={v.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "12px 12px", fontSize: 13, fontWeight: 600, color: COLORS.text }}>{v.name}<div style={{ fontSize: 11, color: COLORS.textMuted, fontWeight: 400 }}>{v.plate}</div></td>
                <td style={{ padding: "12px 12px", fontSize: 13, color: COLORS.textMuted }}>{v.driver}</td>
                <td style={{ padding: "12px 12px", fontSize: 13, color: COLORS.text, fontWeight: 500 }}>{v.speed} km/h</td>
                <td style={{ padding: "12px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: COLORS.border, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${v.fuel}%`, background: v.fuel < 30 ? COLORS.danger : v.fuel < 60 ? COLORS.warning : COLORS.success, borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 12, color: COLORS.textMuted, minWidth: 30 }}>{v.fuel}%</span>
                  </div>
                </td>
                <td style={{ padding: "12px 12px" }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: v.engine === "ON" ? COLORS.success : v.engine === "IDLE" ? COLORS.warning : COLORS.textMuted }}>{v.engine}</span>
                </td>
                <td style={{ padding: "12px 12px" }}><StatusBadge status={v.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function VehiclesPage({ vehicles }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <input placeholder="Search vehicles..." style={{ padding: "9px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, width: 240, outline: "none", color: COLORS.text }} />
        <button style={{ background: COLORS.primary, color: "white", border: "none", padding: "9px 18px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          + Add Vehicle
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
        {vehicles.map(v => (
          <div key={v.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: COLORS.text }}>{v.name}</div>
                <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{v.plate}</div>
              </div>
              <StatusBadge status={v.status} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Driver", value: v.driver },
                { label: "Speed", value: `${v.speed} km/h` },
                { label: "Engine", value: v.engine },
                { label: "Fuel", value: `${v.fuel}%` },
              ].map(f => (
                <div key={f.label} style={{ background: COLORS.surfaceAlt, borderRadius: 8, padding: "10px 12px" }}>
                  <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 2 }}>{f.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{f.value}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button style={{ flex: 1, padding: "7px", borderRadius: 7, border: `1px solid ${COLORS.border}`, background: "white", fontSize: 12, cursor: "pointer", color: COLORS.primary, fontWeight: 500 }}>Track</button>
              <button style={{ flex: 1, padding: "7px", borderRadius: 7, border: `1px solid ${COLORS.border}`, background: "white", fontSize: 12, cursor: "pointer", color: COLORS.textMuted }}>Edit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrackingPage({ vehicles }) {
  const [selected, setSelected] = useState(vehicles[0]);
  const [liveSpeed, setLiveSpeed] = useState(selected.speed);

  useEffect(() => {
    if (selected.status !== "moving") return;
    const t = setInterval(() => setLiveSpeed(Math.floor(40 + Math.random() * 50)), 2000);
    return () => clearInterval(t);
  }, [selected]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16 }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.textMuted, marginBottom: 10 }}>Select Vehicle</div>
        {vehicles.map(v => (
          <div key={v.id} onClick={() => { setSelected(v); setLiveSpeed(v.speed); }}
            style={{ background: selected.id === v.id ? COLORS.primaryLight : COLORS.surface, border: `1px solid ${selected.id === v.id ? COLORS.primary : COLORS.border}`, borderRadius: 10, padding: "12px 14px", marginBottom: 8, cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: COLORS.text }}>{v.name}</div>
              <StatusBadge status={v.status} />
            </div>
            <div style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 4 }}>{v.driver}</div>
          </div>
        ))}
      </div>
      <div>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px", marginBottom: 14 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: COLORS.text, marginBottom: 14 }}>{selected.name} — Live Map</div>
          <MiniMap vehicles={vehicles} selected={selected.id} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            { label: "Live Speed", value: `${liveSpeed} km/h`, color: COLORS.primary },
            { label: "GPS Location", value: `${selected.lat.toFixed(4)}, ${selected.lng.toFixed(4)}`, color: COLORS.success },
            { label: "Fuel Level", value: `${selected.fuel}%`, color: selected.fuel < 30 ? COLORS.danger : COLORS.warning },
          ].map(s => (
            <div key={s.label} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 11, color: COLORS.textMuted }}>{s.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color, marginTop: 4 }}>{s.value}</div>
            </div>
          ))}
        </div>
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: "18px 20px", marginTop: 14 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: COLORS.text, marginBottom: 14 }}>GPS Log History</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                {["Time", "Latitude", "Longitude", "Speed"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "7px 10px", fontSize: 12, color: COLORS.textMuted, fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {gpsHistory.map((g, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "10px 10px", fontSize: 13, color: COLORS.textMuted }}>{g.time}</td>
                  <td style={{ padding: "10px 10px", fontSize: 13, color: COLORS.text }}>{g.lat}</td>
                  <td style={{ padding: "10px 10px", fontSize: 13, color: COLORS.text }}>{g.lng}</td>
                  <td style={{ padding: "10px 10px", fontSize: 13, fontWeight: 600, color: COLORS.primary }}>{g.speed} km/h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TripsPage() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["All", "Ongoing", "Completed"].map(f => (
            <button key={f} style={{ padding: "7px 14px", borderRadius: 7, border: `1px solid ${COLORS.border}`, background: f === "All" ? COLORS.primary : "white", color: f === "All" ? "white" : COLORS.textMuted, fontSize: 12, cursor: "pointer", fontWeight: f === "All" ? 600 : 400 }}>{f}</button>
          ))}
        </div>
        <input type="date" style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, color: COLORS.text }} />
      </div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: COLORS.surfaceAlt, borderBottom: `1px solid ${COLORS.border}` }}>
              {["Vehicle", "Driver", "From", "To", "Distance", "Duration", "Date", "Status"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "12px 14px", fontSize: 12, color: COLORS.textMuted, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mockTrips.map(t => (
              <tr key={t.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "13px 14px", fontSize: 13, fontWeight: 600, color: COLORS.text }}>{t.vehicle}</td>
                <td style={{ padding: "13px 14px", fontSize: 13, color: COLORS.textMuted }}>{t.driver}</td>
                <td style={{ padding: "13px 14px", fontSize: 13, color: COLORS.text }}>{t.start}</td>
                <td style={{ padding: "13px 14px", fontSize: 13, color: COLORS.text }}>{t.end}</td>
                <td style={{ padding: "13px 14px", fontSize: 13, color: COLORS.primary, fontWeight: 600 }}>{t.distance}</td>
                <td style={{ padding: "13px 14px", fontSize: 13, color: COLORS.textMuted }}>{t.duration}</td>
                <td style={{ padding: "13px 14px", fontSize: 12, color: COLORS.textMuted }}>{t.date}</td>
                <td style={{ padding: "13px 14px" }}><StatusBadge status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AlertsPage() {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: 20 }}>
        <div style={{ background: COLORS.dangerLight, border: `1px solid #fca5a5`, borderRadius: 10, padding: "14px 16px", display: "flex", gap: 12, alignItems: "center" }}>
          <AlertIcon type="danger" />
          <div><div style={{ fontWeight: 700, fontSize: 18, color: COLORS.danger }}>2</div><div style={{ fontSize: 12, color: COLORS.danger }}>Critical Alerts</div></div>
        </div>
        <div style={{ background: COLORS.warningLight, border: `1px solid #fcd34d`, borderRadius: 10, padding: "14px 16px", display: "flex", gap: 12, alignItems: "center" }}>
          <AlertIcon type="warning" />
          <div><div style={{ fontWeight: 700, fontSize: 18, color: COLORS.warning }}>2</div><div style={{ fontSize: 12, color: COLORS.warning }}>Warnings</div></div>
        </div>
      </div>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
        {mockAlerts.map((alert, i) => (
          <div key={alert.id} style={{ display: "flex", gap: 16, alignItems: "center", padding: "16px 20px", borderBottom: i < mockAlerts.length - 1 ? `1px solid ${COLORS.border}` : "none" }}>
            <AlertIcon type={alert.type} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, color: COLORS.text, fontWeight: 500 }}>{alert.msg}</div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 3 }}>{alert.vehicle} · {alert.time}</div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20, background: alert.type === "danger" ? COLORS.dangerLight : COLORS.warningLight, color: alert.type === "danger" ? COLORS.danger : COLORS.warning }}>
              {alert.type === "danger" ? "Critical" : "Warning"}
            </span>
            <button style={{ padding: "6px 12px", borderRadius: 7, border: `1px solid ${COLORS.border}`, background: "white", fontSize: 12, cursor: "pointer", color: COLORS.textMuted }}>Dismiss</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FleetDashboard() {
  const [activePage, setActivePage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [vehicles, setVehicles] = useState(mockVehicles);

  useEffect(() => {
    const t = setInterval(() => {
      setVehicles(prev => prev.map(v => v.status === "moving" ? { ...v, speed: Math.floor(35 + Math.random() * 60), lat: v.lat + (Math.random() - 0.5) * 0.001, lng: v.lng + (Math.random() - 0.5) * 0.001 } : v));
    }, 3000);
    return () => clearInterval(t);
  }, []);

  const pageTitles = { dashboard: "Dashboard", vehicles: "Vehicles", tracking: "Live Tracking", trips: "Trip History", alerts: "Alerts" };

  return (
    <div style={{ display: "flex", height: "100vh", background: COLORS.bg, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <Sidebar active={activePage} setActive={setActivePage} collapsed={collapsed} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: "0 24px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button onClick={() => setCollapsed(c => !c)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: COLORS.textMuted }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
            </button>
            <h1 style={{ fontSize: 16, fontWeight: 700, color: COLORS.text, margin: 0 }}>{pageTitles[activePage]}</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.success }} />
            <span style={{ fontSize: 12, color: COLORS.textMuted }}>Live · Updated just now</span>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {activePage === "dashboard" && <DashboardPage vehicles={vehicles} />}
          {activePage === "vehicles" && <VehiclesPage vehicles={vehicles} />}
          {activePage === "tracking" && <TrackingPage vehicles={vehicles} />}
          {activePage === "trips" && <TripsPage />}
          {activePage === "alerts" && <AlertsPage />}
        </div>
      </div>
    </div>
  );
}
