import React, { useMemo, useState } from "react";
import {
  Activity, Ambulance, ArrowRight, Bell, ChartNoAxesColumnIncreasing,
  Check, CheckCircle2, ClipboardList, Clock3, Hospital, MapPin,
  Navigation, Plus, ShieldCheck, Siren, Truck, UserRound, X
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import logo from "./assets/suraksha-logo.png";

const hospitalsSeed = [
  { id: 1, name: "KEM Hospital, Mumbai", distance: "1.8 km", eta: "~6 min", icu: "2 Free", cardiologist: "Available", ventilator: "Yes", blood: "Available", status: "Confirmed", color: "green" },
  { id: 2, name: "Sion Hospital", distance: "3.8 km", eta: "~12 min", icu: "1 Free", cardiologist: "Pending", ventilator: "Yes", blood: "Unknown", status: "Pending", color: "yellow" },
  { id: 3, name: "Holy Family Hospital", distance: "5.1 km", eta: "~15 min", icu: "Unavailable", cardiologist: "Unavailable", ventilator: "No", blood: "Unknown", status: "Not Available", color: "muted" }
];

const navItems = [
  { id: "new", label: "New Emergency", Icon: Plus },
  { id: "cases", label: "Active Cases", Icon: ClipboardList },
  { id: "hospitals", label: "Hospitals", Icon: Hospital },
  { id: "ambulances", label: "Ambulances", Icon: Truck },
  { id: "analytics", label: "Analytics", Icon: ChartNoAxesColumnIncreasing }
];

const ambulanceIcon = L.divIcon({ className: "map-ambulance-marker", html: "🚑", iconSize: [30, 30], iconAnchor: [15, 15] });
const hospitalIcon = L.divIcon({ className: "map-hospital-marker", html: "H", iconSize: [30, 30], iconAnchor: [15, 15] });

function App() {
  const [page, setPage] = useState("new");
  const [emergencyType, setEmergencyType] = useState("Cardiac Emergency");
  const [condition, setCondition] = useState("Chest pain, breathlessness");
  const [support, setSupport] = useState(["ICU", "Cardiologist"]);
  const [caseCreated, setCaseCreated] = useState(false);
  const [receiptTime] = useState("02:14 PM");
  const [showNotice, setShowNotice] = useState(true);

  const toggleSupport = (item) => setSupport(current =>
    current.includes(item) ? current.filter(x => x !== item) : [...current, item]
  );

  const createCase = (event) => {
    event.preventDefault();
    setCaseCreated(true);
    setPage("cases");
  };

  const hospitals = useMemo(() => hospitalsSeed, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><img src={logo} alt="SURAKSHA-PATH logo" /></div>
        <nav className="nav-list">
          {navItems.map(({ id, label, Icon }) => (
            <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
              <Icon size={21} strokeWidth={2.2} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="dispatcher">
          <div className="avatar"><UserRound size={23} /></div>
          <div><strong>Dispatch-01</strong><small>Control Room</small></div>
        </div>
      </aside>

      <main className="main-area">
        {page === "new" && (
          <section className="request-view">
            <header className="page-heading">
              <div className="siren-icon"><Siren size={43} fill="currentColor" /></div>
              <div><h1>New Emergency Request</h1><p>Enter patient and emergency details</p></div>
            </header>
            <form className="request-form" onSubmit={createCase}>
              <label>Emergency Type <b>*</b></label>
              <select value={emergencyType} onChange={e => setEmergencyType(e.target.value)} required>
                <option>Cardiac Emergency</option><option>Road Accident</option><option>Stroke</option>
                <option>Respiratory Emergency</option><option>Trauma</option><option>Other</option>
              </select>

              <label>Patient Condition (Brief) <b>*</b></label>
              <textarea value={condition} onChange={e => setCondition(e.target.value)} required />

              <label>Required Support <b>*</b></label>
              <div className="support-options">
                {["ICU", "Cardiologist", "Ventilator", "Blood (A+)"].map(item => (
                  <button type="button" key={item} onClick={() => toggleSupport(item)}
                    className={`support-chip ${support.includes(item) ? "selected" : ""}`}>
                    <span className="fake-check">{support.includes(item) ? <Check size={13} /> : ""}</span>{item}
                  </button>
                ))}
              </div>
              <button className="primary-button" type="submit" disabled={!condition.trim() || support.length === 0}>
                Find Suitable Hospital <ArrowRight size={19} />
              </button>
              <p className="demo-note">Prototype data only · Hospital availability is simulated for demonstration</p>
            </form>
          </section>
        )}

        {(page === "cases" || page === "hospitals") && (
          <section className="readiness-view">
            <header className="page-heading compact">
              <div className="heading-icon"><Hospital size={31} /></div>
              <div><h1>Hospital Readiness</h1><p>Matching hospitals based on clinical need &amp; availability</p></div>
            </header>
            {caseCreated && <div className="case-strip"><span>Active emergency</span><strong>{emergencyType}</strong><small>{condition}</small></div>}
            <div className="hospital-list">
              {hospitals.map((h, index) => (
                <article className={`hospital-card ${h.color}`} key={h.id}>
                  <div className="hospital-top">
                    <div className="hospital-photo"><Hospital size={27} /></div>
                    <div className="hospital-title"><h2>{h.name}</h2><p><MapPin size={14} /> {h.distance} <span>•</span> <Clock3 size={14} /> {h.eta}</p></div>
                    <span className={`status ${h.color}`}>{h.status === "Confirmed" && <Check size={14}/>} {h.status}</span>
                  </div>
                  <div className="resource-grid">
                    <span><Hospital size={16}/> ICU: {h.icu}</span>
                    <span><UserRound size={16}/> Cardiologist: {h.cardiologist}</span>
                    <span><Activity size={16}/> Ventilator: {h.ventilator}</span>
                    <span><span className="blood-drop">♦</span> Blood (A+): {h.blood}</span>
                  </div>
                  {index === 0 && (
                    <div className="receipt">
                      <div className="receipt-icon"><ClipboardList size={27}/></div>
                      <div className="receipt-content"><h3>Readiness Receipt</h3><p>Hospital has accepted the case.</p>
                        <div className="receipt-meta"><span>Confirmed at: {receiptTime}</span><span>Expires at: 02:44 PM (30 min)</span></div>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
            <button className="primary-button route-button" onClick={() => setPage("ambulances")}>
              View Route to Confirmed Hospital <ArrowRight size={18}/>
            </button>
          </section>
        )}

        {page === "ambulances" && <RouteView onBack={() => setPage("cases")} />}
        {page === "analytics" && <SimplePanel title="Analytics" subtitle="Emergency coordination overview" />}
      </main>
    </div>
  );
}

function RouteView({ onBack }) {
  const center = [19.027, 72.856];
  const ambulance = [19.025, 72.850];
  const hospital = [19.027, 72.862];
  const route = [ambulance, [19.0255,72.852], [19.026,72.854], [19.026,72.857], hospital];

  return (
    <section className="route-view">
      <header className="route-heading"><div><h1>Route to Confirmed Hospital</h1></div><span className="in-route"><span/> In-Route</span></header>
      <div className="route-grid">
        <div className="route-info">
          <div className="destination-card">
            <div><Hospital size={28}/><span>Destination</span></div>
            <strong>KEM Hospital, Mumbai</strong>
            <div className="eta-block"><Clock3 size={29}/><div><span>ETA</span><strong>~ 6 min (1.8 km)</strong></div></div>
          </div>
          <div className="primary-hospital"><small>Primary Hospital</small><div><strong>KEM Hospital</strong><span className="status green"><Check size={13}/> Confirmed</span></div></div>
          <div className="backup-hospital"><small>Backup Hospital</small><div><strong>Sion Hospital</strong><span className="status yellow">◉ Standby</span></div></div>
          <button className="outline-button" onClick={onBack}>View Hospital Readiness</button>
        </div>
        <div className="map-frame">
          <MapContainer center={center} zoom={15} scrollWheelZoom={true}>
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Polyline positions={route} pathOptions={{ color: "#1688ff", weight: 6, opacity: 0.95 }} />
            <Marker position={ambulance} icon={ambulanceIcon}><Popup>Ambulance · In route</Popup></Marker>
            <Marker position={hospital} icon={hospitalIcon}><Popup>KEM Hospital · Confirmed</Popup></Marker>
          </MapContainer>
        </div>
      </div>
      <div className="tracking-bar"><Activity size={18}/> Live Tracking &amp; Updates <span>Demo route · Mumbai</span></div>
    </section>
  );
}

function SimplePanel({ title, subtitle }) {
  return <section className="simple-panel"><h1>{title}</h1><p>{subtitle}</p><div className="empty-state"><ShieldCheck size={38}/><strong>Coordination overview</strong><span>Demo module ready for integration.</span></div></section>;
}

export default App;
