import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import {
  Bus, MapPin, Navigation, User, Phone, Lock,
  Map as MapIcon, Clock, ArrowLeft, ArrowRight, ShieldCheck,
  Search, Zap, Star, Route, Timer, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const socket = io('http://localhost:5000');

const PUNJAB_ROUTES = [
  {
    id: 1, busId: "PB-10-AZ-1234",
    name: "PRTC: Ludhiana Express",
    operator: "PRTC",
    type: "Express",
    path: "Ludhiana - Jalandhar - Amritsar",
    fare: "₹280",
    duration: "3h 00m",
    stops: [
      { name: "Ludhiana ISBT", time: "08:00 AM" },
      { name: "Phagwara Junction", time: "08:50 AM" },
      { name: "Jalandhar City", time: "09:30 AM" },
      { name: "Beas Bus Stand", time: "10:15 AM" },
      { name: "Amritsar Golden Gate", time: "11:00 AM" }
    ],
    coords: [
      { label: "Ludhiana", progress: 0 },
      { label: "Phagwara", progress: 1 },
      { label: "Jalandhar", progress: 2 },
      { label: "Beas", progress: 3 },
      { label: "Amritsar", progress: 4 }
    ]
  },
  {
    id: 2, busId: "PB-65-XY-5678",
    name: "Punjab Roadways: Malwa Express",
    operator: "Punjab Roadways",
    type: "Semi-Deluxe",
    path: "Chandigarh - Patiala - Bathinda",
    fare: "₹390",
    duration: "4h 45m",
    stops: [
      { name: "Chandigarh ISBT 43", time: "07:00 AM" },
      { name: "Patiala Bus Stand", time: "08:30 AM" },
      { name: "Barnala Junction", time: "10:15 AM" },
      { name: "Bathinda City", time: "11:45 AM" }
    ],
    coords: [
      { label: "Chandigarh", progress: 0 },
      { label: "Patiala", progress: 1 },
      { label: "Barnala", progress: 2 },
      { label: "Bathinda", progress: 3 }
    ]
  },
  {
    id: 3, busId: "PB-02-AZ-9999",
    name: "Orbit: Amritsar Link",
    operator: "Orbit Aviation",
    type: "AC Deluxe",
    path: "Amritsar - Tarn Taran - Ferozepur",
    fare: "₹220",
    duration: "3h 30m",
    stops: [
      { name: "Amritsar ISBT", time: "06:30 AM" },
      { name: "Tarn Taran", time: "07:15 AM" },
      { name: "Zira", time: "08:45 AM" },
      { name: "Ferozepur City", time: "10:00 AM" }
    ],
    coords: [
      { label: "Amritsar", progress: 0 },
      { label: "Tarn Taran", progress: 1 },
      { label: "Zira", progress: 2 },
      { label: "Ferozepur", progress: 3 }
    ]
  },
  {
    id: 4, busId: "PB-11-MN-3344",
    name: "PEPSU: State Queen",
    operator: "PEPSU Roadways",
    type: "Ordinary",
    path: "Patiala - Sangrur - Mansa",
    fare: "₹160",
    duration: "3h 00m",
    stops: [
      { name: "Patiala ISBT", time: "11:00 AM" },
      { name: "Sangrur City", time: "12:15 PM" },
      { name: "Sunam", time: "12:45 PM" },
      { name: "Mansa Junction", time: "02:00 PM" }
    ],
    coords: [
      { label: "Patiala", progress: 0 },
      { label: "Sangrur", progress: 1 },
      { label: "Sunam", progress: 2 },
      { label: "Mansa", progress: 3 }
    ]
  },
  {
    id: 5, busId: "PB-07-AS-1122",
    name: "Doaba Express",
    operator: "Punjab Roadways",
    type: "Express",
    path: "Hoshiarpur - Jalandhar - Kapurthala",
    fare: "₹120",
    duration: "2h 00m",
    stops: [
      { name: "Hoshiarpur", time: "08:15 AM" },
      { name: "Adampur", time: "08:45 AM" },
      { name: "Jalandhar City", time: "09:30 AM" },
      { name: "Kapurthala", time: "10:15 AM" }
    ],
    coords: [
      { label: "Hoshiarpur", progress: 0 },
      { label: "Adampur", progress: 1 },
      { label: "Jalandhar", progress: 2 },
      { label: "Kapurthala", progress: 3 }
    ]
  },
  {
    id: 6, busId: "PB-08-CD-7788",
    name: "Majha Superfast",
    operator: "PRTC",
    type: "AC Deluxe",
    path: "Pathankot - Gurdaspur - Amritsar",
    fare: "₹310",
    duration: "3h 15m",
    stops: [
      { name: "Pathankot ISBT", time: "06:00 AM" },
      { name: "Gurdaspur", time: "07:00 AM" },
      { name: "Batala", time: "08:00 AM" },
      { name: "Amritsar ISBT", time: "09:15 AM" }
    ],
    coords: [
      { label: "Pathankot", progress: 0 },
      { label: "Gurdaspur", progress: 1 },
      { label: "Batala", progress: 2 },
      { label: "Amritsar", progress: 3 }
    ]
  },
  {
    id: 7, busId: "PB-12-EF-5566",
    name: "CTU Volvo: Capital Connect",
    operator: "CTU",
    type: "Volvo AC",
    path: "Chandigarh - Ludhiana",
    fare: "₹350",
    duration: "2h 30m",
    stops: [
      { name: "Chandigarh ISBT 43", time: "09:00 AM" },
      { name: "Khanna", time: "10:00 AM" },
      { name: "Ludhiana ISBT", time: "11:30 AM" }
    ],
    coords: [
      { label: "Chandigarh", progress: 0 },
      { label: "Khanna", progress: 1 },
      { label: "Ludhiana", progress: 2 }
    ]
  },
  {
    id: 8, busId: "PB-04-GH-2233",
    name: "Punbus: Abohar Shuttle",
    operator: "Punbus",
    type: "Ordinary",
    path: "Bathinda - Muktsar - Abohar",
    fare: "₹140",
    duration: "2h 45m",
    stops: [
      { name: "Bathinda City", time: "01:00 PM" },
      { name: "Muktsar", time: "02:15 PM" },
      { name: "Malout", time: "03:00 PM" },
      { name: "Abohar", time: "03:45 PM" }
    ],
    coords: [
      { label: "Bathinda", progress: 0 },
      { label: "Muktsar", progress: 1 },
      { label: "Malout", progress: 2 },
      { label: "Abohar", progress: 3 }
    ]
  },
  {
    id: 9, busId: "PB-14-JK-9900",
    name: "Mohali City Liner",
    operator: "CTU",
    type: "City Bus",
    path: "Mohali - Chandigarh - Panchkula",
    fare: "₹30",
    duration: "1h 15m",
    stops: [
      { name: "Mohali Phase 8", time: "07:30 AM" },
      { name: "Chandigarh Sec 17", time: "08:00 AM" },
      { name: "Chandigarh ISBT", time: "08:15 AM" },
      { name: "Panchkula Sec 5", time: "08:45 AM" }
    ],
    coords: [
      { label: "Mohali", progress: 0 },
      { label: "Chandigarh Sec 17", progress: 1 },
      { label: "Chandigarh ISBT", progress: 2 },
      { label: "Panchkula", progress: 3 }
    ]
  },
  {
    id: 10, busId: "PB-03-LM-4455",
    name: "Border Express",
    operator: "Punjab Roadways",
    type: "Express",
    path: "Amritsar - Wagah Border",
    fare: "₹50",
    duration: "0h 45m",
    stops: [
      { name: "Amritsar ISBT", time: "10:00 AM" },
      { name: "Attari", time: "10:30 AM" },
      { name: "Wagah Border", time: "10:45 AM" }
    ],
    coords: [
      { label: "Amritsar", progress: 0 },
      { label: "Attari", progress: 1 },
      { label: "Wagah Border", progress: 2 }
    ]
  }
];

const TYPE_COLORS = {
  "Express": "#4C6444",
  "Semi-Deluxe": "#8B7355",
  "AC Deluxe": "#2E6B4F",
  "Ordinary": "#7A7A6A",
  "Volvo AC": "#3D5A80",
  "City Bus": "#6A994E"
};

// Helper: compute ETA from scheduled departure time
function getETA(route) {
  const now = new Date();
  const depStr = route.stops[route.stops.length - 1].time; // last stop arrival
  const [time, ampm] = depStr.split(' ');
  const [h, m] = time.split(':').map(Number);
  let hours = h;
  if (ampm === 'PM' && h !== 12) hours += 12;
  if (ampm === 'AM' && h === 12) hours = 0;
  const arrival = new Date();
  arrival.setHours(hours, m, 0, 0);
  const diff = Math.round((arrival - now) / 60000);
  if (diff > 0 && diff < 600) return `${diff} min`;
  return route.duration; // fallback to total duration
}

// ============================
// APP
// ============================
export default function App() {
  const [view, setView] = useState('landing');
  const [driverData, setDriverData] = useState(null);

  return (
    <div className="app-container">
      <AnimatePresence mode="wait">
        {view === 'landing' && <LandingView key="landing" onSelect={role =>
          setView(role === 'driver' ? 'driver-auth' : 'user-tracking')
        } />}
        {view === 'driver-auth' && <DriverAuth key="auth" onLogin={d => { setDriverData(d); setView('driver-dashboard'); }} onBack={() => setView('landing')} />}
        {view === 'driver-dashboard' && <DriverDashboard key="dash" driver={driverData} onLogout={() => setView('landing')} />}
        {view === 'user-tracking' && <UserTracking key="track" onBack={() => setView('landing')} />}
      </AnimatePresence>
    </div>
  );
}

// ============================
// LANDING
// ============================
function LandingView({ onSelect }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ padding: '50px 24px 30px', textAlign: 'center', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

      <div className="animate-float" style={{
        background: 'linear-gradient(145deg, #4C6444 0%, #6B8F5E 100%)',
        width: 90, height: 90, borderRadius: 28,
        margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 12px 30px rgba(76, 100, 68, 0.35)'
      }}>
        <Bus size={44} color="white" />
      </div>

      <h1 style={{ fontSize: 34, fontWeight: 800, color: 'var(--primary-dark)', letterSpacing: '-0.5px' }}>WhereIsMyBus</h1>
      <p style={{ color: 'var(--text-alt)', marginTop: 8, fontSize: 15, lineHeight: 1.5 }}>
        Track buses across cities in Punjab.<br />Real-time location & schedules.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 40 }}>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="btn btn-primary" onClick={() => onSelect('driver')}
          style={{ height: 100, fontSize: 16, flexDirection: 'column', gap: 6 }}>
          <User size={28} />
          <span>Driver Portal</span>
          <span style={{ fontSize: 12, opacity: 0.8, fontWeight: 400 }}>Start routes & share live location</span>
        </motion.button>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="btn btn-secondary" onClick={() => onSelect('parent')}
          style={{ height: 100, fontSize: 16, flexDirection: 'column', gap: 6 }}>
          <MapPin size={28} />
          <span>Track a Bus</span>
          <span style={{ fontSize: 12, opacity: 0.8, fontWeight: 400 }}>Live ETA & schedule info</span>
        </motion.button>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: 'var(--text-light)' }}>
        <ShieldCheck size={14} />
        <span>Trusted by Punjab State Transport</span>
      </div>
    </motion.div>
  );
}

// ============================
// DRIVER AUTH
// ============================
function DriverAuth({ onLogin, onBack }) {
  const [phone, setPhone] = useState('9999999999');
  const [pass, setPass] = useState('driver');
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      onLogin({ name: "Harpreet Singh", id: "D102", bus: "PB-10-AZ-1234" });
      setLoading(false);
    }, 800);
  };

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      style={{ padding: 24, minHeight: '100vh' }}>

      <button onClick={onBack} className="btn-ghost" style={{ marginBottom: 20, padding: '8px 0', border: 'none', background: 'none', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)', cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 500 }}>
        <ArrowLeft size={18} /> Back
      </button>

      <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Driver Login</h2>
      <p style={{ color: 'var(--text-alt)', marginBottom: 30, fontSize: 14 }}>Access your route dashboard</p>

      <div className="input-group">
        <label className="input-label">Mobile Number</label>
        <input className="input-field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Enter 10-digit number" />
      </div>
      <div className="input-group">
        <label className="input-label">Password</label>
        <input type="password" className="input-field" value={pass} onChange={e => setPass(e.target.value)} placeholder="Enter password" />
      </div>

      <motion.button whileTap={{ scale: 0.97 }} className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleLogin} disabled={loading}>
        {loading ? "Signing in..." : "Login to Dashboard"}
      </motion.button>
    </motion.div>
  );
}

// ============================
// DRIVER DASHBOARD
// ============================
function DriverDashboard({ driver, onLogout }) {
  const [activeRoute, setActiveRoute] = useState(null);
  const [location, setLocation] = useState(null);
  const intervalRef = useRef(null);

  const startTracking = (route) => {
    setActiveRoute(route);
    socket.emit('start_route', { busId: driver.bus, routeId: route.id, driverId: driver.id });
    let index = 0;
    intervalRef.current = setInterval(() => {
      const pos = route.coords[index % route.coords.length];
      setLocation({ label: pos.label, progress: pos.progress });
      socket.emit('update_location', { busId: driver.bus, location: { label: pos.label, progress: pos.progress } });
      index++;
    }, 30000);
  };

  const stopTracking = () => {
    clearInterval(intervalRef.current);
    setActiveRoute(null);
    setLocation(null);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: 20, minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <p style={{ fontSize: 14, color: 'var(--text-alt)' }}>Sat Sri Akaal,</p>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)' }}>{driver.name}</h2>
        </div>
        <button onClick={onLogout} style={{ border: '1.5px solid var(--accent)', background: 'none', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 13, color: 'var(--text-alt)' }}>Logout</button>
      </div>

      {!activeRoute ? (
        <>
          <h4 style={{ marginBottom: 14, color: 'var(--text-alt)', fontSize: 13, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>Select Route</h4>
          {PUNJAB_ROUTES.map(r => (
            <div key={r.id} className="card" onClick={() => startTracking(r)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="route-badge">{r.type}</span>
                  <h3 style={{ marginTop: 8, fontSize: 16 }}>{r.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-alt)', marginTop: 2 }}>{r.path}</p>
                </div>
                <ChevronRight size={20} color="var(--accent)" />
              </div>
            </div>
          ))}
        </>
      ) : (
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} style={{
          background: 'linear-gradient(145deg, var(--primary) 0%, var(--primary-dark) 100%)',
          color: 'white', padding: 24, borderRadius: 'var(--radius-lg)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div className="animate-pulse" style={{ width: 10, height: 10, borderRadius: '50%', background: '#6CFF6C' }} />
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '1.5px' }}>LIVE ON ROUTE</span>
          </div>
          <h2 style={{ fontSize: 20 }}>{activeRoute.name}</h2>
          <p style={{ opacity: 0.7, fontSize: 13, marginTop: 4 }}>Bus: {driver.bus}</p>
          <div style={{ background: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 14, marginTop: 16 }}>
            <p style={{ fontSize: 12, opacity: 0.7 }}>Currently near</p>
            <h3 style={{ fontSize: 20, marginTop: 2 }}>{location?.label || 'Starting...'}</h3>
          </div>
          <button onClick={stopTracking} style={{ marginTop: 20, width: '100%', padding: 14, border: 'none', borderRadius: 12, background: 'rgba(188, 71, 73, 0.9)', color: 'white', fontFamily: 'var(--font)', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
            End Journey
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}

// ============================
// USER TRACKING
// ============================
function UserTracking({ onBack }) {
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [busLocation, setBusLocation] = useState(null);
  const [fromSearch, setFromSearch] = useState('');
  const [toSearch, setToSearch] = useState('');
  const simRef = useRef(null);

  useEffect(() => {
    if (selectedRoute && !busLocation) {
      let idx = 0;
      simRef.current = setInterval(() => {
        const pos = selectedRoute.coords[idx % selectedRoute.coords.length];
        setBusLocation({ label: pos.label, progress: pos.progress });
        idx++;
      }, 15000);
    }
    return () => clearInterval(simRef.current);
  }, [selectedRoute, busLocation]);

  useEffect(() => {
    if (selectedRoute) {
      socket.emit('track_bus', selectedRoute.busId);
      const handler = (data) => {
        if (data.location && typeof data.location.progress !== 'undefined') {
          setBusLocation(data.location);
          clearInterval(simRef.current);
        }
      };
      socket.on('location_update', handler);
      return () => socket.off('location_update', handler);
    }
  }, [selectedRoute]);

  const filtered = PUNJAB_ROUTES.filter(r =>
    r.path.toLowerCase().includes(fromSearch.toLowerCase()) &&
    r.path.toLowerCase().includes(toSearch.toLowerCase())
  );

  if (selectedRoute) {
    const totalStops = selectedRoute.stops.length;
    const defaultEta = getETA(selectedRoute);
    const etaMinutes = busLocation ? `${Math.max(5, (totalStops - 1 - busLocation.progress) * 15)} min` : defaultEta;
    const currentStop = busLocation?.label || selectedRoute.stops[0].name;

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: '100vh' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--accent-light)' }}>
          <button onClick={() => { setSelectedRoute(null); setBusLocation(null); }} style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex' }}><ArrowLeft size={22} color="var(--text-main)" /></button>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 700 }}>{selectedRoute.name}</h3>
            <p style={{ fontSize: 12, color: 'var(--text-alt)' }}>{selectedRoute.operator} • {selectedRoute.type}</p>
          </div>
        </div>

        {/* Live Status */}
        <div style={{ padding: '20px' }}>
          <div style={{
            background: 'linear-gradient(145deg, var(--primary) 0%, var(--primary-dark) 100%)',
            color: 'white', padding: 24, borderRadius: 'var(--radius-lg)',
            boxShadow: '0 12px 30px rgba(76, 100, 68, 0.3)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <div className="animate-pulse" style={{ width: 10, height: 10, borderRadius: '50%', background: '#6CFF6C' }} />
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '1.5px' }}>LIVE TRACKING</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <p style={{ fontSize: 12, opacity: 0.6 }}>Last Seen Near</p>
                <h2 style={{ fontSize: 26, fontWeight: 700, marginTop: 2 }}>{currentStop}</h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 12, opacity: 0.6 }}>Arriving In</p>
                <h2 style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>{etaMinutes}</h2>
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '10px 14px', borderRadius: 12, marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <Bus size={16} />
              <span>Heading towards <strong>{selectedRoute.stops[totalStops - 1].name}</strong></span>
            </div>
          </div>
        </div>

        {/* Info Row */}
        <div style={{ display: 'flex', gap: 10, padding: '0 20px', marginBottom: 20 }}>
          <div style={{ flex: 1, background: 'var(--surface-warm)', padding: 14, borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
            <Timer size={18} color="var(--primary)" style={{ marginBottom: 4 }} />
            <p style={{ fontSize: 13, fontWeight: 600 }}>{selectedRoute.duration}</p>
            <p style={{ fontSize: 11, color: 'var(--text-light)' }}>Duration</p>
          </div>
          <div style={{ flex: 1, background: 'var(--surface-warm)', padding: 14, borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
            <Route size={18} color="var(--primary)" style={{ marginBottom: 4 }} />
            <p style={{ fontSize: 13, fontWeight: 600 }}>{totalStops} Stops</p>
            <p style={{ fontSize: 11, color: 'var(--text-light)' }}>On Route</p>
          </div>
          <div style={{ flex: 1, background: 'var(--surface-warm)', padding: 14, borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
            <Zap size={18} color="var(--primary)" style={{ marginBottom: 4 }} />
            <p style={{ fontSize: 13, fontWeight: 600 }}>{selectedRoute.fare}</p>
            <p style={{ fontSize: 11, color: 'var(--text-light)' }}>Fare</p>
          </div>
        </div>

        {/* Schedule */}
        <div style={{ padding: '0 20px 40px' }}>
          <h4 style={{ marginBottom: 16, fontSize: 15 }}>Route Schedule</h4>
          <div style={{ borderLeft: '2px solid var(--accent-light)', marginLeft: 8, paddingLeft: 22 }}>
            {selectedRoute.stops.map((stop, idx) => {
              const isPassed = busLocation && idx <= busLocation.progress;
              const isCurrent = busLocation && idx === busLocation.progress;
              return (
                <div key={idx} style={{ marginBottom: 22, position: 'relative', opacity: isPassed && !isCurrent ? 0.5 : 1 }}>
                  <div style={{
                    position: 'absolute', left: -29, top: 3, width: 14, height: 14, borderRadius: '50%',
                    background: isCurrent ? 'var(--success)' : isPassed ? 'var(--accent)' : 'var(--accent-light)',
                    border: '3px solid white', boxShadow: '0 0 0 2px var(--accent-light)'
                  }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: isCurrent ? 700 : 500, fontSize: 14, color: isCurrent ? 'var(--primary)' : 'var(--text-main)' }}>{stop.name}</span>
                      {isCurrent && <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--success)', fontWeight: 600 }}>● CURRENT</span>}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-alt)', background: 'var(--surface-warm)', padding: '3px 8px', borderRadius: 6, fontWeight: 500 }}>{stop.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    );
  }

  // Route List View
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: '100vh' }}>
      {/* Search Header */}
      <div style={{ padding: '24px 20px 20px', background: 'linear-gradient(180deg, var(--primary) 0%, var(--primary-dark) 100%)', color: 'white' }}>
        <button onClick={onBack} style={{ border: 'none', background: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14, cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 14 }}>
          <ArrowLeft size={18} /> Home
        </button>
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Find Your Bus</h2>

        <div style={{ background: 'white', borderRadius: 'var(--radius)', padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottom: '1px solid #eee' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', border: '2.5px solid var(--primary)' }} />
            <input placeholder="From city..." style={{ border: 'none', width: '100%', outline: 'none', fontSize: 15, fontFamily: 'var(--font)', color: 'var(--text-main)' }}
              value={fromSearch} onChange={e => setFromSearch(e.target.value)} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 12 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--primary)' }} />
            <input placeholder="To destination..." style={{ border: 'none', width: '100%', outline: 'none', fontSize: 15, fontFamily: 'var(--font)', color: 'var(--text-main)' }}
              value={toSearch} onChange={e => setToSearch(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Results */}
      <div style={{ padding: '16px 16px 40px' }}>
        <p style={{ fontSize: 13, color: 'var(--text-alt)', marginBottom: 12, fontWeight: 500 }}>{filtered.length} buses found</p>

        {filtered.map(route => {
          const eta = getETA(route);
          return (
          <div key={route.id} className="card" onClick={() => setSelectedRoute(route)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, color: 'white', background: TYPE_COLORS[route.type] || '#666' }}>{route.type}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-light)' }}>{route.operator}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{route.name}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-alt)' }}>{route.path}</p>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>{route.fare}</p>
                <p style={{ fontSize: 11, color: 'var(--text-light)' }}>{route.duration}</p>
              </div>
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', flex: 1, paddingBottom: 4 }}>
                {route.stops.slice(0, 3).map(s => <span key={s.name} className="stop-tag">{s.name}</span>)}
                {route.stops.length > 3 && <span className="stop-tag">+{route.stops.length - 3}</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, background: 'rgba(106, 153, 78, 0.1)', padding: '5px 10px', borderRadius: 8 }}>
                <Timer size={13} color="var(--success)" />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)' }}>ETA {eta}</span>
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </motion.div>
  );
}
