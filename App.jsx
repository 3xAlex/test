import { useState, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

/* ══════════════════════════════════════════════════════════
   DESIGN SYSTEM — MILLION DOLLAR EDITION
══════════════════════════════════════════════════════════ */
const C = {
  bg:       "#040404",
  surface:  "#080808",
  card:     "#0C0C0C",
  card2:    "#111111",
  card3:    "#161616",
  border:   "rgba(255,255,255,0.055)",
  borderHi: "rgba(201,168,76,0.35)",
  gold:     "#C9A84C",
  goldLo:   "rgba(201,168,76,0.08)",
  goldGlow: "rgba(201,168,76,0.15)",
  cream:    "#F0ECE3",
  muted:    "#2E2E2E",
  muted2:   "#555",
  muted3:   "#888",
  success:  "#4A9A5B",
  danger:   "#A84848",
  warn:     "#B07830",
  blue:     "#4878A8",
  purple:   "#7858A8",
  teal:     "#388A7A",
};

const F = {
  display: "'Cormorant Garamond', Georgia, serif",
  body:    "'Sora', system-ui, sans-serif",
};

/* ══════════════════════════════════════════════════════════
   LOCAL STORAGE
══════════════════════════════════════════════════════════ */
const db = {
  get: (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} },
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const todayStr = () => new Date().toISOString().slice(0, 10);
const pfx = (u, s) => `${u}::${s}`;

function getPast(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (n - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

/* ══════════════════════════════════════════════════════════
   TDEE CALCULATOR
══════════════════════════════════════════════════════════ */
function calcTDEE({ weight, height, age, gender, activity, goal }) {
  const bmr = gender === "male"
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;
  const mult = { sedentary:1.2, light:1.375, moderate:1.55, active:1.725, veryActive:1.9 };
  const tdee = Math.round(bmr * (mult[activity] || 1.55));
  const adj = { loseFat:-400, recomp:-150, maintain:0, gainMuscle:300 };
  const target = tdee + (adj[goal] || 0);
  const p = Math.round(weight * (goal === "gainMuscle" ? 2.2 : goal === "loseFat" ? 2.4 : 2.0));
  const f = Math.round((target * 0.25) / 9);
  const c = Math.max(Math.round((target - p * 4 - f * 9) / 4), 0);
  return { tdee, target, protein: p, fat: f, carbs: c };
}

/* ══════════════════════════════════════════════════════════
   GLOBAL STYLES
══════════════════════════════════════════════════════════ */
const GCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&family=Sora:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; }
  body {
    background: ${C.bg};
    color: ${C.cream};
    -webkit-font-smoothing: antialiased;
    font-family: ${F.body};
  }

  /* Noise texture overlay */
  body::before {
    content: '';
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
    opacity: 0.022;
  }

  #root { position: relative; z-index: 1; }

  input, select, textarea, button { font-family: ${F.body}; }
  input[type="time"]::-webkit-calendar-picker-indicator,
  input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.3); cursor: pointer; }
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; }
  ::-webkit-scrollbar { width: 2px; height: 2px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${C.muted}; border-radius: 99px; }
  input::placeholder, textarea::placeholder { color: ${C.muted2}; }
  select option { background: #111; color: ${C.cream}; }

  /* Animations */
  @keyframes fadeUp   { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes slideRight { from { opacity:0; transform:translateX(-16px); } to { opacity:1; transform:translateX(0); } }
  @keyframes glow     { 0%,100% { box-shadow: 0 0 20px ${C.goldGlow}; } 50% { box-shadow: 0 0 40px ${C.goldGlow}, 0 0 60px rgba(201,168,76,0.08); } }
  @keyframes ringFill { from { stroke-dasharray: 0 999; } }
  @keyframes pulse    { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
  @keyframes shimmer  { 0% { background-position:-200% 0; } 100% { background-position:200% 0; } }

  .fade-up    { animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
  .fade-in    { animation: fadeIn 0.3s ease forwards; }
  .slide-right { animation: slideRight 0.35s cubic-bezier(0.16,1,0.3,1) forwards; }

  .card-hover {
    transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
    cursor: default;
  }
  .card-hover:hover {
    border-color: ${C.borderHi} !important;
    box-shadow: 0 0 0 1px ${C.goldGlow}, 0 8px 40px rgba(0,0,0,0.6) !important;
    transform: translateY(-1px);
  }

  .nav-link {
    transition: all 0.15s;
    cursor: pointer;
    border-left: 1.5px solid transparent;
    user-select: none;
  }
  .nav-link:hover { background: ${C.goldLo}; color: ${C.cream} !important; }
  .nav-active {
    background: ${C.goldLo} !important;
    border-left: 1.5px solid ${C.gold} !important;
    color: ${C.gold} !important;
  }

  .btn-base {
    cursor: pointer;
    transition: all 0.15s;
    user-select: none;
    outline: none;
  }
  .btn-base:hover { filter: brightness(1.1); transform: translateY(-1px); }
  .btn-base:active { transform: translateY(0); filter: brightness(0.95); }

  .inp-base {
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .inp-base:focus {
    border-color: ${C.gold} !important;
    box-shadow: 0 0 0 3px ${C.goldGlow};
    outline: none;
  }

  .stagger > * { opacity: 0; animation: fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
  .stagger > *:nth-child(1) { animation-delay: 0.04s; }
  .stagger > *:nth-child(2) { animation-delay: 0.09s; }
  .stagger > *:nth-child(3) { animation-delay: 0.14s; }
  .stagger > *:nth-child(4) { animation-delay: 0.19s; }
  .stagger > *:nth-child(5) { animation-delay: 0.24s; }
  .stagger > *:nth-child(6) { animation-delay: 0.29s; }
  .stagger > *:nth-child(7) { animation-delay: 0.34s; }
  .stagger > *:nth-child(8) { animation-delay: 0.39s; }

  .ring-animate { animation: ringFill 1.2s cubic-bezier(0.16,1,0.3,1) forwards; }
`;

/* ══════════════════════════════════════════════════════════
   BASE COMPONENTS
══════════════════════════════════════════════════════════ */
const Card = ({ children, style, className = "", glow }) => (
  <div className={`card-hover ${className}`} style={{
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 16,
    padding: 22,
    boxShadow: glow ? `0 0 30px ${C.goldGlow}` : "0 4px 24px rgba(0,0,0,0.4)",
    ...style,
  }}>
    {children}
  </div>
);

const Label = ({ children, style }) => (
  <div style={{ fontSize: 10, color: C.muted2, textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 8, fontWeight: 500, ...style }}>
    {children}
  </div>
);

const Inp = ({ style, ...props }) => (
  <input className="inp-base" style={{
    background: C.card2, border: `1px solid ${C.border}`, borderRadius: 10,
    padding: "11px 14px", color: C.cream, fontSize: 13, width: "100%",
    ...style,
  }} {...props} />
);

const Sel = ({ children, style, ...props }) => (
  <select className="inp-base" style={{
    background: C.card2, border: `1px solid ${C.border}`, borderRadius: 10,
    padding: "11px 14px", color: C.cream, fontSize: 13, width: "100%", ...style,
  }} {...props}>{children}</select>
);

const Btn = ({ children, gold, danger, success, ghost, sm, style, ...props }) => (
  <button className="btn-base" style={{
    background: danger ? C.danger : gold ? C.gold : success ? C.success : ghost ? "transparent" : C.card2,
    color: (gold || danger || success) ? (gold ? "#050505" : "#fff") : C.cream,
    border: `1px solid ${danger ? C.danger : gold ? C.gold : success ? C.success : C.border}`,
    borderRadius: 10, padding: sm ? "7px 16px" : "11px 22px",
    fontSize: sm ? 12 : 13, fontWeight: 600, letterSpacing: "0.01em",
    boxShadow: gold ? `0 0 20px ${C.goldGlow}` : "none",
    ...style,
  }} {...props}>{children}</button>
);

const Badge = ({ children, color = C.gold }) => (
  <span style={{
    background: `${color}14`, color, border: `1px solid ${color}25`,
    borderRadius: 20, padding: "3px 11px", fontSize: 11, fontWeight: 600, letterSpacing: "0.03em",
  }}>{children}</span>
);

const Divider = ({ style }) => <div style={{ height: 1, background: C.border, ...style }} />;

const Del = ({ onClick }) => (
  <span onClick={e => { e.stopPropagation(); onClick(); }} style={{ color: C.muted2, cursor: "pointer", fontSize: 18, lineHeight: 1, padding: "0 3px", flexShrink: 0, transition: "color 0.15s" }}
    onMouseEnter={e => e.target.style.color = C.danger}
    onMouseLeave={e => e.target.style.color = C.muted2}>×</span>
);

const Empty = ({ msg }) => (
  <div style={{ textAlign: "center", padding: "50px 20px", color: C.muted2, fontSize: 13 }}>
    <div style={{ fontFamily: F.display, fontSize: 32, color: C.muted, marginBottom: 10, opacity: 0.4 }}>∅</div>
    {msg}
  </div>
);

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.card2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}>
      <div style={{ color: C.muted2, marginBottom: 5, fontSize: 11 }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ color: p.color || C.gold, fontWeight: 600 }}>{p.name}: {p.value}{p.unit || ""}</div>)}
    </div>
  );
};

/* ── Animated Calorie Ring ── */
function CalRing({ consumed = 0, target = 2000, size = 150 }) {
  const r = (size - 18) / 2, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(consumed / target, 1);
  const over = consumed > target;
  const color = over ? C.danger : pct > 0.88 ? C.warn : C.gold;
  const remaining = target - consumed;
  const id = `grad-${size}`;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.7" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.card2} strokeWidth={9} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={9}
          strokeDasharray={`${circ * pct} ${circ}`} strokeLinecap="round"
          className="ring-animate"
          style={{ filter: `drop-shadow(0 0 6px ${color}60)` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
        <div style={{ fontFamily: F.display, fontSize: Math.round(size * 0.2), fontWeight: 700, color, lineHeight: 1 }}>{consumed}</div>
        <div style={{ fontSize: 10, color: C.muted2, letterSpacing: "0.08em" }}>KCAL</div>
        <div style={{ fontSize: 10, color: over ? C.danger : C.muted2, marginTop: 2 }}>
          {over ? `+${Math.abs(remaining)} over` : `${remaining} left`}
        </div>
      </div>
    </div>
  );
}

/* ── Macro Bar ── */
function MacroBar({ label, eaten, target, color }) {
  const pct = Math.min((eaten / (target || 1)) * 100, 100);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 11, color: C.muted2, textTransform: "uppercase", letterSpacing: "0.1em" }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color }}>{eaten}g <span style={{ color: C.muted2, fontWeight: 400 }}>/ {target}g</span></span>
      </div>
      <div style={{ height: 4, background: C.card3, borderRadius: 99, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${color}80, ${color})`, borderRadius: 99, transition: "width 0.7s cubic-bezier(0.16,1,0.3,1)", boxShadow: `0 0 8px ${color}50` }} />
      </div>
    </div>
  );
}

/* ── Stat Tile ── */
function Tile({ icon, label, value, sub, color = C.cream, large, style }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: large ? "22px 24px" : "18px 20px", ...style }}>
      <div style={{ fontSize: 15, marginBottom: 10, opacity: 0.7 }}>{icon}</div>
      <Label>{label}</Label>
      <div style={{ fontFamily: F.display, fontSize: large ? 38 : 30, fontWeight: 700, color, lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.muted2, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   LOGIN
══════════════════════════════════════════════════════════ */
function Login({ onLogin, onNewUser }) {
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");
  const [reg, setReg] = useState(false);
  const [err, setErr] = useState("");

  const go = () => {
    if (!name.trim() || !pass.trim()) return setErr("Please fill in all fields.");
    setErr("");
    const users = db.get("__users__") || {};
    if (reg) {
      if (users[name.trim()]) return setErr("That username is taken.");
      users[name.trim()] = pass;
      db.set("__users__", users);
      onNewUser(name.trim());
    } else {
      if (users[name.trim()] !== pass) return setErr("Incorrect username or password.");
      onLogin(name.trim());
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <style>{GCSS}</style>
      {/* Background glow */}
      <div style={{ position:"fixed", top:"30%", left:"50%", transform:"translate(-50%,-50%)", width:600, height:600, background:`radial-gradient(circle, ${C.goldGlow} 0%, transparent 70%)`, pointerEvents:"none", zIndex:0 }} />

      <div style={{ width: 400, position: "relative", zIndex: 1 }} className="fade-up">
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ width: 60, height: 60, borderRadius: 18, background: C.goldLo, border: `1px solid ${C.gold}30`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", fontSize: 26, boxShadow: `0 0 40px ${C.goldGlow}`, animation: "glow 3s ease-in-out infinite" }}>
            <span style={{ color: C.gold }}>◈</span>
          </div>
          <h1 style={{ fontFamily: F.display, fontSize: 44, fontWeight: 600, color: C.cream, letterSpacing: "-0.02em", lineHeight: 1.1, marginBottom: 8 }}>
            Your Space
          </h1>
          <p style={{ color: C.muted2, fontSize: 13 }}>{reg ? "Create your personal dashboard" : "Welcome back"}</p>
        </div>

        <div style={{ background: "linear-gradient(135deg, #0C0C0C 0%, #090909 100%)", border: `1px solid ${C.border}`, borderRadius: 20, padding: 36, boxShadow: "0 24px 80px rgba(0,0,0,0.7)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <Label>Username</Label>
              <Inp placeholder="yourname" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && go()} />
            </div>
            <div>
              <Label>Password</Label>
              <Inp type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && go()} />
            </div>
            {err && <div style={{ color: C.danger, fontSize: 12, padding: "9px 13px", background: `${C.danger}10`, borderRadius: 9, border: `1px solid ${C.danger}20` }}>{err}</div>}
            <Btn gold style={{ width: "100%", padding: "13px", fontSize: 14, marginTop: 4 }} onClick={go}>
              {reg ? "Create Account" : "Sign In"} →
            </Btn>
            <p style={{ textAlign: "center", fontSize: 13, color: C.muted2 }}>
              {reg ? "Already have an account? " : "New here? "}
              <span style={{ color: C.gold, cursor: "pointer", fontWeight: 600 }} onClick={() => { setReg(!reg); setErr(""); }}>
                {reg ? "Sign In" : "Register"}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ONBOARDING WIZARD
══════════════════════════════════════════════════════════ */
const STEPS = [
  { title: "The basics", sub: "Your age, height and gender power the calorie math." },
  { title: "Your body right now", sub: "Starting point. We'll track every change from here." },
  { title: "Your primary goal", sub: "One clear objective. This sets your calorie target." },
  { title: "How active are you?", sub: "The single biggest factor in your daily energy needs." },
];

function Onboard({ onDone }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ age:"", gender:"male", height:"", weight:"", bodyFat:"", goal:"loseFat", activity:"moderate" });
  const [err, setErr] = useState("");
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const valid = () => {
    if (step === 0 && (!f.age || !f.height)) return "Fill in age and height.";
    if (step === 1 && !f.weight) return "Enter your current weight.";
    return "";
  };

  const next = () => {
    const e = valid(); if (e) return setErr(e); setErr("");
    if (step < STEPS.length - 1) setStep(step + 1);
    else {
      const profile = { ...f, age: +f.age, height: +f.height, weight: +f.weight, bodyFat: +f.bodyFat || null, created: todayStr() };
      onDone({ ...profile, ...calcTDEE(profile) });
    }
  };

  const pct = ((step + 1) / STEPS.length) * 100;
  const goals = [
    { v:"loseFat",    l:"Lose Body Fat",       s:"Caloric deficit · High protein",   em:"↓" },
    { v:"recomp",     l:"Body Recomposition",  s:"Slight deficit · Balanced macros", em:"⟳" },
    { v:"maintain",   l:"Maintain",            s:"Eat at TDEE · Performance focus",  em:"—" },
    { v:"gainMuscle", l:"Build Muscle",        s:"Caloric surplus · High carbs",     em:"↑" },
  ];
  const acts = [
    { v:"sedentary",  l:"Sedentary",        s:"Desk job, barely moving" },
    { v:"light",      l:"Lightly Active",   s:"Exercise 1–3 days/week" },
    { v:"moderate",   l:"Moderately Active",s:"Exercise 3–5 days/week" },
    { v:"active",     l:"Very Active",      s:"Hard training 6–7 days/week" },
    { v:"veryActive", l:"Athlete",          s:"Physical job + daily training" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <style>{GCSS}</style>
      <div style={{ position:"fixed", top:"20%", left:"50%", transform:"translate(-50%,-50%)", width:500, height:500, background:`radial-gradient(circle, ${C.goldGlow} 0%, transparent 70%)`, pointerEvents:"none" }} />

      <div style={{ width:"100%", maxWidth:520, position:"relative", zIndex:1 }} className="fade-up">
        {/* Header */}
        <div style={{ marginBottom:40 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <span style={{ fontSize:11, color:C.muted2, letterSpacing:"0.1em" }}>STEP {step+1} OF {STEPS.length}</span>
            <span style={{ fontSize:11, color:C.gold, fontWeight:600 }}>{Math.round(pct)}%</span>
          </div>
          <div style={{ height:2, background:C.card2, borderRadius:99 }}>
            <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg, ${C.gold}80, ${C.gold})`, borderRadius:99, transition:"width 0.5s cubic-bezier(0.16,1,0.3,1)", boxShadow:`0 0 10px ${C.goldGlow}` }} />
          </div>
        </div>

        <div style={{ marginBottom:32 }}>
          <h2 style={{ fontFamily:F.display, fontSize:36, fontWeight:600, color:C.cream, letterSpacing:"-0.02em", lineHeight:1.1, marginBottom:8 }}>{STEPS[step].title}</h2>
          <p style={{ fontSize:13, color:C.muted2, lineHeight:1.7 }}>{STEPS[step].sub}</p>
        </div>

        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:20, padding:32, boxShadow:"0 24px 80px rgba(0,0,0,0.6)" }}>

          {step === 0 && (
            <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                <div><Label>Age</Label><Inp type="number" placeholder="19" value={f.age} onChange={e=>set("age",e.target.value)} /></div>
                <div><Label>Gender</Label><Sel value={f.gender} onChange={e=>set("gender",e.target.value)}><option value="male">Male</option><option value="female">Female</option></Sel></div>
              </div>
              <div><Label>Height (cm)</Label><Inp type="number" placeholder="178" value={f.height} onChange={e=>set("height",e.target.value)} /></div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
              <div><Label>Current Weight (kg)</Label><Inp type="number" placeholder="75.0" value={f.weight} onChange={e=>set("weight",e.target.value)} /></div>
              <div>
                <Label>Body Fat % <span style={{ textTransform:"none", letterSpacing:0, color:C.muted, fontWeight:400 }}>(optional — estimate ok)</span></Label>
                <Inp type="number" placeholder="18" value={f.bodyFat} onChange={e=>set("bodyFat",e.target.value)} />
              </div>
              <div style={{ background:C.card2, border:`1px solid ${C.border}`, borderRadius:10, padding:"12px 15px", fontSize:12, color:C.muted2, lineHeight:1.7 }}>
                💡 Rough guide — Athletic: 8–15% · Fit: 15–20% · Average: 20–28%
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
              {goals.map(g => (
                <div key={g.v} onClick={()=>set("goal",g.v)} style={{
                  display:"flex", alignItems:"center", gap:16, padding:"15px 18px", borderRadius:12, cursor:"pointer",
                  background: f.goal===g.v ? C.goldLo : C.card2,
                  border: `1px solid ${f.goal===g.v ? C.gold : C.border}`,
                  transition:"all 0.15s",
                  boxShadow: f.goal===g.v ? `0 0 20px ${C.goldGlow}` : "none",
                }}>
                  <div style={{ width:38, height:38, borderRadius:11, background:f.goal===g.v?C.gold:C.card3, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, color:f.goal===g.v?"#050505":C.muted2, fontWeight:700, flexShrink:0, transition:"all 0.15s" }}>{g.em}</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:f.goal===g.v?C.gold:C.cream, marginBottom:2 }}>{g.l}</div>
                    <div style={{ fontSize:11, color:C.muted2 }}>{g.s}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
              {acts.map(a => (
                <div key={a.v} onClick={()=>set("activity",a.v)} style={{
                  padding:"13px 18px", borderRadius:12, cursor:"pointer",
                  background:f.activity===a.v?C.goldLo:C.card2,
                  border:`1px solid ${f.activity===a.v?C.gold:C.border}`,
                  transition:"all 0.15s",
                }}>
                  <div style={{ fontSize:13, fontWeight:600, color:f.activity===a.v?C.gold:C.cream, marginBottom:2 }}>{a.l}</div>
                  <div style={{ fontSize:11, color:C.muted2 }}>{a.s}</div>
                </div>
              ))}
            </div>
          )}

          {err && <div style={{ color:C.danger, fontSize:12, marginTop:14, padding:"9px 13px", background:`${C.danger}10`, borderRadius:9, border:`1px solid ${C.danger}20` }}>{err}</div>}

          <div style={{ display:"flex", justifyContent:"space-between", marginTop:26 }}>
            {step > 0 ? <Btn ghost sm onClick={()=>{setStep(step-1);setErr("");}} style={{ color:C.muted2 }}>← Back</Btn> : <div/>}
            <Btn gold onClick={next} style={{ minWidth:140 }}>
              {step===STEPS.length-1 ? "Calculate & Launch →" : "Continue →"}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════════════════════ */
const NAV = [
  { id:"overview",  icon:"⌂",  l:"Overview"   },
  { id:"nutrition", icon:"◉",  l:"Nutrition"  },
  { id:"workouts",  icon:"◈",  l:"Workouts"   },
  { id:"sleep",     icon:"◑",  l:"Sleep"      },
  { id:"body",      icon:"♦",  l:"Body Stats" },
  { id:"goals",     icon:"◎",  l:"Goals"      },
  { id:"todos",     icon:"✦",  l:"To-Do"      },
];

function Sidebar({ tab, setTab, user, profile, onLogout }) {
  const goalLabel = { loseFat:"Fat Loss", recomp:"Recomposition", maintain:"Maintenance", gainMuscle:"Muscle Gain" };
  return (
    <div style={{ width:218, background:`linear-gradient(180deg, #0A0A0A 0%, #080808 100%)`, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", minHeight:"100vh", position:"sticky", top:0, flexShrink:0 }}>

      {/* User section */}
      <div style={{ padding:"28px 20px 22px", borderBottom:`1px solid ${C.border}` }}>
        <div style={{ width:36, height:36, borderRadius:11, background:C.goldLo, border:`1px solid ${C.gold}25`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, color:C.gold, marginBottom:16, boxShadow:`0 0 20px ${C.goldGlow}` }}>◈</div>
        <div style={{ fontSize:10, color:C.muted2, letterSpacing:"0.13em", textTransform:"uppercase", marginBottom:4 }}>Signed in as</div>
        <div style={{ fontFamily:F.display, fontSize:22, fontWeight:600, color:C.gold, lineHeight:1.1, marginBottom:6 }}>{user}</div>
        {profile && (
          <div style={{ fontSize:11, color:C.muted2, lineHeight:1.6 }}>
            <div>{profile.target} kcal · {goalLabel[profile.goal]||""}</div>
            <div style={{ color:C.muted, marginTop:2 }}>P{profile.protein}·C{profile.carbs}·F{profile.fat}</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:"14px 10px", display:"flex", flexDirection:"column", gap:2 }}>
        {NAV.map(({ id, icon, l }) => (
          <div key={id} className={`nav-link ${tab===id?"nav-active":""}`} onClick={()=>setTab(id)}
            style={{ display:"flex", alignItems:"center", gap:11, padding:"10px 14px", borderRadius:10, fontSize:13, fontWeight:tab===id?600:400, color:tab===id?C.gold:C.muted2 }}>
            <span style={{ fontSize:14 }}>{icon}</span>{l}
            {tab===id && <div style={{ marginLeft:"auto", width:5, height:5, borderRadius:"50%", background:C.gold, boxShadow:`0 0 8px ${C.gold}` }} />}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding:"14px 10px", borderTop:`1px solid ${C.border}` }}>
        <Btn onClick={onLogout} style={{ width:"100%", fontSize:12, padding:"9px" }}>Sign Out</Btn>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   OVERVIEW
══════════════════════════════════════════════════════════ */
function Overview({ user, profile, nutrition, workouts, sleep, metrics }) {
  const hr = new Date().getHours();
  const greet = hr<5?"Up late,":hr<12?"Good morning,":hr<17?"Good afternoon,":"Good evening,";
  const date = new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});

  const todayNut = nutrition.filter(n=>n.date===todayStr());
  const cals    = todayNut.reduce((a,n)=>a+n.calories,0);
  const protein = todayNut.reduce((a,n)=>a+(n.protein||0),0);
  const carbs   = todayNut.reduce((a,n)=>a+(n.carbs||0),0);
  const fat     = todayNut.reduce((a,n)=>a+(n.fat||0),0);

  const todayWo = workouts.find(w=>w.date===todayStr());
  const lastSlp = sleep[sleep.length-1];
  const lastWt  = metrics.filter(m=>m.type==="Weight").slice(-1)[0];
  const startWt = metrics.filter(m=>m.type==="Weight")[0];
  const wtDelta = (startWt&&lastWt&&startWt.id!==lastWt.id) ? (lastWt.value-startWt.value).toFixed(1) : null;

  const wChart = getPast(14).map(d => ({
    date: d.slice(5),
    cals: nutrition.filter(n=>n.date===d).reduce((a,n)=>a+n.calories,0),
    target: profile?.target||2000,
  }));

  const slpChart = sleep.slice(-10).map(s=>({ date:s.date.slice(5), h:s.hours, q:s.quality }));

  const wtChart = metrics.filter(m=>m.type==="Weight").slice(-12).map(m=>({ date:m.date.slice(5), v:m.value }));

  const woFreq = getPast(14).map(d => ({
    date: d.slice(5),
    n: workouts.filter(w=>w.date===d&&w.type!=="Rest Day").length,
  }));

  const slpAvg = sleep.length ? (sleep.reduce((a,s)=>a+s.hours,0)/sleep.length).toFixed(1) : null;

  return (
    <div>
      {/* Hero greeting */}
      <div style={{ marginBottom:32 }} className="fade-up">
        <div style={{ fontSize:11, color:C.muted2, letterSpacing:"0.1em", marginBottom:6 }}>{date}</div>
        <h1 style={{ fontFamily:F.display, fontSize:52, fontWeight:600, color:C.cream, letterSpacing:"-0.025em", lineHeight:1.0 }}>
          {greet} <span style={{ color:C.gold, fontStyle:"italic" }}>{user}.</span>
        </h1>
        {profile && (
          <div style={{ marginTop:10, fontSize:13, color:C.muted2 }}>
            {profile.target} kcal target today · {profile.protein}g protein goal
          </div>
        )}
      </div>

      {/* Bento grid row 1 */}
      <div style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:14, marginBottom:14 }} className="stagger">

        {/* Calorie ring + macros */}
        <Card glow style={{ display:"flex", gap:24, alignItems:"center", padding:"24px 28px" }}>
          <CalRing consumed={Math.round(cals)} target={profile?.target||2000} size={150} />
          <div style={{ minWidth:200 }}>
            <div style={{ fontFamily:F.display, fontSize:18, fontWeight:600, color:C.cream, marginBottom:18 }}>Today's Intake</div>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <MacroBar label="Protein" eaten={Math.round(protein)} target={profile?.protein||150} color={C.blue} />
              <MacroBar label="Carbs"   eaten={Math.round(carbs)}   target={profile?.carbs||250}   color={C.gold} />
              <MacroBar label="Fat"     eaten={Math.round(fat)}     target={profile?.fat||70}     color={C.purple} />
            </div>
          </div>
        </Card>

        {/* 4 mini tiles */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gridTemplateRows:"1fr 1fr", gap:14 }}>
          <Tile icon="◈" label="Today's Workout" value={todayWo?todayWo.type:"Rest"} sub={todayWo?`${todayWo.duration||"—"}m · ${todayWo.exercises?.length||0} exercises`:"Not logged"} color={todayWo?C.gold:C.muted2} />
          <Tile icon="◑" label="Last Sleep" value={lastSlp?`${lastSlp.hours}h`:"—"} sub={lastSlp?`Avg ${slpAvg}h across ${sleep.length} nights`:"No data"} color={lastSlp?(lastSlp.hours>=7?C.success:lastSlp.hours>=6?C.warn:C.danger):C.muted2} />
          <Tile icon="♦" label="Weight" value={lastWt?`${lastWt.value}kg`:"—"}
            sub={wtDelta?`${parseFloat(wtDelta)>0?"+":""}${wtDelta}kg since start`:lastWt?"Latest measurement":"Not logged"}
            color={wtDelta?(parseFloat(wtDelta)<0?C.success:C.danger):C.cream} />
          <Tile icon="◉" label="TDEE" value={profile?.tdee||"—"} sub={`Goal: ${profile?.target||"—"} kcal/day`} color={C.cream} />
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:14, marginBottom:14 }} className="stagger">
        <Card style={{ cursor:"default" }} className="">
          <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, marginBottom:16, color:C.cream }}>Calories · 14 Days</div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={wChart} barSize={12} barGap={2}>
              <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={3} />
              <YAxis stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip/>}/>
              <Bar dataKey="target" name="Target" fill={`${C.gold}14`} radius={[4,4,0,0]}/>
              <Bar dataKey="cals" name="Eaten" fill={C.gold} radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ cursor:"default" }} className="">
          <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, marginBottom:16, color:C.cream }}>Sleep · Last 10</div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={slpChart}>
              <defs>
                <linearGradient id="slpG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.blue} stopOpacity={0.35}/>
                  <stop offset="95%" stopColor={C.blue} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} />
              <YAxis domain={[0,10]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Area type="monotone" dataKey="h" name="Hours" stroke={C.blue} strokeWidth={2} fill="url(#slpG)" dot={{fill:C.blue,r:2,strokeWidth:0}}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {wtChart.length > 1 ? (
          <Card style={{ cursor:"default" }} className="">
            <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, marginBottom:16, color:C.cream }}>Weight Trend</div>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={wtChart}>
                <defs>
                  <linearGradient id="wtG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.gold} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={C.gold} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={Math.floor(wtChart.length/4)}/>
                <YAxis domain={["auto","auto"]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
                <Tooltip content={<Tip/>}/>
                <Area type="monotone" dataKey="v" name="kg" stroke={C.gold} strokeWidth={2} fill="url(#wtG)" dot={{fill:C.gold,r:2,strokeWidth:0}}/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        ) : (
          <Card style={{ cursor:"default", display:"flex", alignItems:"center", justifyContent:"center" }} className="">
            <div style={{ textAlign:"center", color:C.muted2 }}>
              <div style={{ fontFamily:F.display, fontSize:40, marginBottom:8, opacity:0.3 }}>♦</div>
              <div style={{ fontSize:12 }}>Log weight to see trend</div>
            </div>
          </Card>
        )}
      </div>

      {/* Workout frequency */}
      <Card style={{ cursor:"default" }} className="fade-up">
        <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, marginBottom:16, color:C.cream }}>Workout Activity · 14 Days</div>
        <ResponsiveContainer width="100%" height={80}>
          <BarChart data={woFreq} barSize={18}>
            <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={1}/>
            <YAxis allowDecimals={false} domain={[0,2]} stroke="transparent" tick={false} axisLine={false} tickLine={false}/>
            <Tooltip content={<Tip/>}/>
            <Bar dataKey="n" name="Sessions" radius={[5,5,2,2]} fill={C.gold}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   NUTRITION
══════════════════════════════════════════════════════════ */
const MEALS = ["Breakfast","Lunch","Dinner","Snack","Pre-Workout","Post-Workout"];

function Nutrition({ data, onSave, profile }) {
  const [form, setForm] = useState({ show:false, name:"", cals:"", protein:"", carbs:"", fat:"", meal:"Breakfast" });
  const [date, setDate] = useState(todayStr());
  const sf = (k,v) => setForm(p=>({...p,[k]:v}));

  const add = () => {
    if (!form.name.trim()||!form.cals) return;
    onSave([...data,{ id:uid(), date, name:form.name, calories:+form.cals||0, protein:+form.protein||0, carbs:+form.carbs||0, fat:+form.fat||0, meal:form.meal }]);
    setForm(p=>({...p,show:false,name:"",cals:"",protein:"",carbs:"",fat:""}));
  };

  const day = data.filter(n=>n.date===date);
  const T = day.reduce((a,n)=>({ cals:a.cals+n.calories, p:a.p+n.protein, c:a.c+n.carbs, f:a.f+n.fat }),{cals:0,p:0,c:0,f:0});

  const calChart = getPast(14).map(d=>({
    date:d.slice(5),
    eaten:data.filter(n=>n.date===d).reduce((a,n)=>a+n.calories,0),
    target:profile?.target||2000,
  }));

  const macroData=[
    {name:"Protein",value:Math.round(T.p),color:C.blue},
    {name:"Carbs",value:Math.round(T.c),color:C.gold},
    {name:"Fat",value:Math.round(T.f),color:C.purple},
  ];

  const byMeal = MEALS.reduce((a,m)=>({...a,[m]:day.filter(n=>n.meal===m)}),{});

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }} className="fade-up">
        <div>
          <h2 style={{ fontFamily:F.display, fontSize:38, fontWeight:600, color:C.cream, letterSpacing:"-0.02em", lineHeight:1.1 }}>Nutrition</h2>
          {profile&&<p style={{ fontSize:13, color:C.muted2, marginTop:6 }}>Daily target: {profile.target} kcal · P{profile.protein} C{profile.carbs} F{profile.fat}</p>}
        </div>
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <Inp type="date" value={date} onChange={e=>setDate(e.target.value)} style={{ width:160 }}/>
          <Btn gold sm onClick={()=>sf("show",!form.show)}>{form.show?"Cancel":"+ Log Food"}</Btn>
        </div>
      </div>

      {/* Summary hero */}
      <div style={{ display:"grid", gridTemplateColumns:"auto 1fr auto", gap:16, marginBottom:16 }} className="stagger">
        <Card glow style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:"24px 28px" }}>
          <CalRing consumed={Math.round(T.cals)} target={profile?.target||2000} size={160}/>
        </Card>

        <Card style={{ cursor:"default" }} className="">
          <div style={{ fontFamily:F.display, fontSize:18, fontWeight:600, color:C.cream, marginBottom:20 }}>Macro Breakdown</div>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <MacroBar label="Protein" eaten={Math.round(T.p)} target={profile?.protein||150} color={C.blue}/>
            <MacroBar label="Carbohydrates" eaten={Math.round(T.c)} target={profile?.carbs||250} color={C.gold}/>
            <MacroBar label="Fat" eaten={Math.round(T.f)} target={profile?.fat||70} color={C.purple}/>
          </div>
        </Card>

        {T.cals>0?(
          <Card style={{ cursor:"default", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"20px 16px", minWidth:180 }} className="">
            <div style={{ fontFamily:F.display, fontSize:16, fontWeight:600, color:C.cream, marginBottom:12 }}>Macro Split</div>
            <PieChart width={140} height:130}>
              <Pie data={macroData} cx={70} cy={65} innerRadius={36} outerRadius={54} paddingAngle={4} dataKey="value">
                {macroData.map((m,i)=><Cell key={i} fill={m.color}/>)}
              </Pie>
              <Tooltip contentStyle={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,fontSize:11}} formatter={(v,n)=>[`${v}g`,n]}/>
            </PieChart>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:"center" }}>
              {macroData.map(m=>(
                <div key={m.name} style={{ display:"flex", alignItems:"center", gap:5, fontSize:10 }}>
                  <div style={{ width:7, height:7, borderRadius:2, background:m.color }}/>
                  <span style={{ color:C.muted2 }}>{m.name}</span>
                </div>
              ))}
            </div>
          </Card>
        ):(
          <Card style={{ cursor:"default", display:"flex", alignItems:"center", justifyContent:"center", minWidth:160 }} className="">
            <div style={{ textAlign:"center", color:C.muted2, fontSize:12 }}>Log food to<br/>see split</div>
          </Card>
        )}
      </div>

      {/* 14-day chart */}
      <Card style={{ cursor:"default", marginBottom:16 }} className="fade-up">
        <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:16 }}>Calorie Trend · 14 Days</div>
        <ResponsiveContainer width="100%" height={130}>
          <BarChart data={calChart} barSize={14} barGap={2}>
            <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={1}/>
            <YAxis stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
            <Tooltip content={<Tip/>}/>
            <Bar dataKey="target" name="Target" fill={`${C.gold}15`} radius={[4,4,0,0]}/>
            <Bar dataKey="eaten" name="Eaten" fill={C.gold} radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Add food form */}
      {form.show&&(
        <Card style={{ marginBottom:16, cursor:"default", border:`1px solid ${C.borderHi}`, boxShadow:`0 0 30px ${C.goldGlow}` }} className="fade-up">
          <div style={{ fontFamily:F.display, fontSize:20, fontWeight:600, color:C.cream, marginBottom:18 }}>Add Food Entry</div>
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:12, marginBottom:12 }}>
            <div><Label>Food Name</Label><Inp placeholder="Chicken breast" value={form.name} onChange={e=>sf("name",e.target.value)}/></div>
            <div><Label>Meal</Label><Sel value={form.meal} onChange={e=>sf("meal",e.target.value)}>{MEALS.map(m=><option key={m}>{m}</option>)}</Sel></div>
            <div><Label>Calories</Label><Inp type="number" placeholder="350" value={form.cals} onChange={e=>sf("cals",e.target.value)}/></div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:18 }}>
            <div><Label>Protein (g)</Label><Inp type="number" placeholder="30" value={form.protein} onChange={e=>sf("protein",e.target.value)}/></div>
            <div><Label>Carbs (g)</Label><Inp type="number" placeholder="40" value={form.carbs} onChange={e=>sf("carbs",e.target.value)}/></div>
            <div><Label>Fat (g)</Label><Inp type="number" placeholder="10" value={form.fat} onChange={e=>sf("fat",e.target.value)}/></div>
          </div>
          <Btn gold sm onClick={add}>Add Entry</Btn>
        </Card>
      )}

      {/* Meal groups */}
      <div className="stagger">
        {day.length===0&&<Empty msg="No food logged for this day."/>}
        {MEALS.filter(m=>byMeal[m].length>0).map(m=>(
          <div key={m} style={{ marginBottom:16 }}>
            <div style={{ fontSize:10, color:C.muted2, textTransform:"uppercase", letterSpacing:"0.13em", marginBottom:9, paddingLeft:2 }}>{m}</div>
            {byMeal[m].map(n=>(
              <div key={n.id} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:"13px 16px", marginBottom:6, display:"flex", alignItems:"center", gap:14, transition:"border-color 0.15s" }}
                onMouseEnter={e=>e.currentTarget.style.borderColor=C.borderHi}
                onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:C.cream, marginBottom:4 }}>{n.name}</div>
                  <div style={{ display:"flex", gap:14, fontSize:11, color:C.muted2 }}>
                    <span style={{ color:C.gold, fontWeight:600 }}>{n.calories} kcal</span>
                    {n.protein>0&&<span style={{color:C.blue}}>P {n.protein}g</span>}
                    {n.carbs>0&&<span>C {n.carbs}g</span>}
                    {n.fat>0&&<span>F {n.fat}g</span>}
                  </div>
                </div>
                <Del onClick={()=>onSave(data.filter(x=>x.id!==n.id))}/>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   WORKOUTS
══════════════════════════════════════════════════════════ */
const WO_TYPES = ["Push","Pull","Legs","Full Body","Cardio","Mobility","Rest Day"];
const WO_COL = { Push:C.gold, Pull:C.blue, Legs:C.purple, "Full Body":C.success, Cardio:C.warn, Mobility:C.teal, "Rest Day":C.muted2 };

function Workouts({ data, onSave }) {
  const [show, setShow] = useState(false);
  const [type, setType] = useState("Push");
  const [dur, setDur] = useState("");
  const [notes, setNotes] = useState("");
  const [exs, setExs] = useState([{name:"",sets:"",reps:"",weight:""}]);

  const upEx = (i,k,v)=>{const u=[...exs];u[i][k]=v;setExs(u);};
  const save = ()=>{
    onSave([...data,{id:uid(),date:todayStr(),type,duration:+dur||null,notes,exercises:exs.filter(e=>e.name.trim())}]);
    setExs([{name:"",sets:"",reps:"",weight:""}]);setNotes("");setDur("");setShow(false);
  };

  const total = data.filter(w=>w.type!=="Rest Day").length;
  const week = data.filter(w=>w.date>=getPast(7)[0]&&w.type!=="Rest Day").length;
  const avgDur = (()=>{ const d=data.filter(w=>w.duration); return d.length?Math.round(d.reduce((a,w)=>a+w.duration,0)/d.length):null; })();

  const freqChart = getPast(14).map(d=>({
    date:d.slice(5),
    n:data.filter(w=>w.date===d&&w.type!=="Rest Day").length,
  }));

  const typeDist = WO_TYPES.map(t=>({name:t,value:data.filter(w=>w.type===t).length})).filter(t=>t.value>0);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }} className="fade-up">
        <div>
          <h2 style={{ fontFamily:F.display, fontSize:38, fontWeight:600, color:C.cream, letterSpacing:"-0.02em" }}>Workouts</h2>
          <p style={{ fontSize:13, color:C.muted2, marginTop:6 }}>Track every session, measure your growth.</p>
        </div>
        <Btn gold sm onClick={()=>setShow(!show)}>{show?"Cancel":"+ Log Session"}</Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:16 }} className="stagger">
        <Tile icon="◈" label="Total Sessions" value={total} sub="lifetime" color={C.gold}/>
        <Tile icon="✦" label="This Week"      value={week}  sub="sessions" color={week>=4?C.success:week>=2?C.warn:C.muted2}/>
        <Tile icon="⏱" label="Avg Duration"   value={avgDur?`${avgDur}m`:"—"} sub="per session" color={C.cream}/>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:14, marginBottom:16 }} className="fade-up">
        <Card style={{ cursor:"default" }} className="">
          <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:16 }}>Sessions · 14 Days</div>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={freqChart} barSize={20}>
              <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={1}/>
              <YAxis allowDecimals={false} domain={[0,3]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Bar dataKey="n" name="Sessions" fill={C.gold} radius={[5,5,2,2]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        {typeDist.length>0?(
          <Card style={{ cursor:"default" }} className="">
            <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:12 }}>By Type</div>
            <PieChart width={170} height={140}>
              <Pie data={typeDist} cx={85} cy={70} outerRadius={60} dataKey="value">
                {typeDist.map((t,i)=><Cell key={i} fill={WO_COL[t.name]||C.gold}/>)}
              </Pie>
              <Tooltip contentStyle={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,fontSize:11}}/>
            </PieChart>
          </Card>
        ):<Card style={{cursor:"default",display:"flex",alignItems:"center",justifyContent:"center"}} className=""><div style={{fontSize:12,color:C.muted2,textAlign:"center"}}>Log workouts to see breakdown</div></Card>}
      </div>

      {show&&(
        <Card style={{ marginBottom:16, cursor:"default", border:`1px solid ${C.borderHi}`, boxShadow:`0 0 30px ${C.goldGlow}` }} className="fade-up">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:14 }}>
            <div><Label>Type</Label><Sel value={type} onChange={e=>setType(e.target.value)}>{WO_TYPES.map(t=><option key={t}>{t}</option>)}</Sel></div>
            <div><Label>Duration (min)</Label><Inp type="number" placeholder="60" value={dur} onChange={e=>setDur(e.target.value)}/></div>
            <div><Label>Notes</Label><Inp placeholder="How was it?" value={notes} onChange={e=>setNotes(e.target.value)}/></div>
          </div>
          {type!=="Rest Day"&&(
            <>
              <Label style={{ marginBottom:10 }}>Exercises</Label>
              {exs.map((ex,i)=>(
                <div key={i} style={{ display:"grid", gridTemplateColumns:"3fr 1fr 1fr 1fr auto", gap:8, marginBottom:7 }}>
                  <Inp placeholder="Exercise" value={ex.name} onChange={e=>upEx(i,"name",e.target.value)}/>
                  <Inp placeholder="Sets" value={ex.sets} onChange={e=>upEx(i,"sets",e.target.value)}/>
                  <Inp placeholder="Reps" value={ex.reps} onChange={e=>upEx(i,"reps",e.target.value)}/>
                  <Inp placeholder="kg" value={ex.weight} onChange={e=>upEx(i,"weight",e.target.value)}/>
                  <Btn danger sm onClick={()=>setExs(exs.filter((_,idx)=>idx!==i))} style={{padding:"11px 10px"}}>✕</Btn>
                </div>
              ))}
              <Btn ghost sm onClick={()=>setExs([...exs,{name:"",sets:"",reps:"",weight:""}])} style={{ borderColor:C.border, marginTop:4, marginBottom:14, color:C.muted2 }}>+ Exercise</Btn>
            </>
          )}
          <Btn gold sm onClick={save}>Save Session</Btn>
        </Card>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:10 }} className="stagger">
        {data.length===0&&<Empty msg="No sessions logged yet."/>}
        {[...data].reverse().map(w=>(
          <Card key={w.id}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:w.exercises?.length?12:0 }}>
              <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap" }}>
                <Badge color={WO_COL[w.type]||C.gold}>{w.type}</Badge>
                {w.duration&&<span style={{ fontSize:12, color:C.muted2 }}>⏱ {w.duration}m</span>}
                {w.notes&&<span style={{ fontSize:12, color:C.muted2 }}>{w.notes}</span>}
              </div>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ fontSize:11, color:C.muted2 }}>{w.date}</span>
                <Del onClick={()=>onSave(data.filter(d=>d.id!==w.id))}/>
              </div>
            </div>
            {w.exercises?.length>0&&(
              <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
                {w.exercises.map((ex,i)=>(
                  <div key={i} style={{ background:C.card2, border:`1px solid ${C.border}`, borderRadius:8, padding:"5px 12px", fontSize:12, color:C.cream }}>
                    <span style={{ fontWeight:600 }}>{ex.name}</span>
                    {ex.sets&&ex.reps&&<span style={{ color:C.muted2 }}> {ex.sets}×{ex.reps}</span>}
                    {ex.weight&&<span style={{ color:C.gold }}> @{ex.weight}kg</span>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   SLEEP
══════════════════════════════════════════════════════════ */
const QL = ["","Poor","Fair","Good","Great","Excellent"];
const QC = ["",C.danger,C.warn,"#A8A840",C.success,"#40A8A8"];

function Sleep({ data, onSave }) {
  const [show, setShow] = useState(false);
  const [bed, setBed] = useState("23:00");
  const [wake, setWake] = useState("07:00");
  const [quality, setQ] = useState(3);

  const hrs = ()=>{ const [bh,bm]=bed.split(":").map(Number),[wh,wm]=wake.split(":").map(Number); let m=(wh*60+wm)-(bh*60+bm); if(m<0)m+=1440; return Math.round(m/6)/10; };
  const save = ()=>{ onSave([...data,{id:uid(),date:todayStr(),bed,wake,hours:hrs(),quality}]); setShow(false); };

  const avg = data.length?(data.reduce((a,s)=>a+s.hours,0)/data.length).toFixed(1):null;
  const best = data.length?Math.max(...data.map(s=>s.hours)):null;
  const avgQ = data.length?(data.reduce((a,s)=>a+s.quality,0)/data.length).toFixed(1):null;

  const durChart = data.slice(-14).map(s=>({date:s.date.slice(5),h:s.hours,q:s.quality}));

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }} className="fade-up">
        <div>
          <h2 style={{ fontFamily:F.display, fontSize:38, fontWeight:600, color:C.cream, letterSpacing:"-0.02em" }}>Sleep</h2>
          <p style={{ fontSize:13, color:C.muted2, marginTop:6 }}>Track rest. Optimize recovery.</p>
        </div>
        <Btn gold sm onClick={()=>setShow(!show)}>{show?"Cancel":"+ Log Sleep"}</Btn>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:12, marginBottom:16 }} className="stagger">
        <Tile icon="◑" label="Avg Sleep" value={avg?`${avg}h`:"—"} color={avg?(+avg>=7?C.success:+avg>=6?C.warn:C.danger):C.muted2} sub="across all logs"/>
        <Tile icon="★" label="Best Night" value={best?`${best}h`:"—"} color={C.success} sub="personal record"/>
        <Tile icon="◎" label="Avg Quality" value={avgQ?`${avgQ}/5`:"—"} color={C.gold} sub="sleep quality score"/>
        <Tile icon="✦" label="Nights Logged" value={data.length} color={C.cream} sub="total tracked"/>
      </div>

      {show&&(
        <Card style={{ marginBottom:16, cursor:"default", border:`1px solid ${C.borderHi}`, boxShadow:`0 0 30px ${C.goldGlow}` }} className="fade-up">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:14 }}>
            <div><Label>Bedtime</Label><Inp type="time" value={bed} onChange={e=>setBed(e.target.value)}/></div>
            <div><Label>Wake Time</Label><Inp type="time" value={wake} onChange={e=>setWake(e.target.value)}/></div>
            <div><Label>Quality</Label><Sel value={quality} onChange={e=>setQ(+e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} — {QL[n]}</option>)}</Sel></div>
          </div>
          <div style={{ fontSize:13, color:C.muted2, marginBottom:14 }}>Duration: <span style={{ color:C.gold, fontWeight:600 }}>{hrs()}h</span></div>
          <Btn gold sm onClick={save}>Save</Btn>
        </Card>
      )}

      {durChart.length>0&&(
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:14, marginBottom:16 }} className="fade-up">
          <Card style={{ cursor:"default" }} className="">
            <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:16 }}>Duration · Last 14 Nights</div>
            <ResponsiveContainer width="100%" height={130}>
              <AreaChart data={durChart}>
                <defs>
                  <linearGradient id="slG2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.blue} stopOpacity={0.35}/>
                    <stop offset="95%" stopColor={C.blue} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={1}/>
                <YAxis domain={[0,11]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
                <Tooltip content={<Tip/>}/>
                <Area type="monotone" dataKey="h" name="Hours" stroke={C.blue} strokeWidth={2} fill="url(#slG2)" dot={{fill:C.blue,r:2,strokeWidth:0}}/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card style={{ cursor:"default" }} className="">
            <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:16 }}>Quality</div>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={durChart} barSize={18}>
                <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={2}/>
                <YAxis domain={[0,5]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
                <Tooltip content={<Tip/>}/>
                <Bar dataKey="q" name="Quality" fill={C.gold} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:8 }} className="stagger">
        {data.length===0&&<Empty msg="No sleep tracked yet. Start logging tonight."/>}
        {[...data].reverse().map(s=>(
          <Card key={s.id}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ display:"flex", gap:20, alignItems:"center" }}>
                <div style={{ fontFamily:F.display, fontSize:40, fontWeight:700, color:s.hours>=7?C.success:s.hours>=6?C.warn:C.danger, lineHeight:1 }}>{s.hours}h</div>
                <div>
                  <div style={{ fontSize:12, color:C.muted2, marginBottom:4 }}>{s.date} · {s.bed} → {s.wake}</div>
                  <span style={{ fontSize:12, color:QC[s.quality], fontWeight:600 }}>{QL[s.quality]}</span>
                </div>
              </div>
              <Del onClick={()=>onSave(data.filter(d=>d.id!==s.id))}/>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   BODY STATS
══════════════════════════════════════════════════════════ */
const MT = ["Weight","Body Fat %","Chest","Waist","Hips","Arms","Legs","Neck"];
const MU = {Weight:"kg","Body Fat %":"%",Chest:"cm",Waist:"cm",Hips:"cm",Arms:"cm",Legs:"cm",Neck:"cm"};
const MC = {Weight:C.gold,"Body Fat %":C.danger,Chest:C.blue,Waist:C.purple,Hips:C.warn,Arms:C.success,Legs:C.teal,Neck:C.muted2};

function Body({ data, onSave }) {
  const [mType, setMType] = useState("Weight");
  const [mVal, setMVal] = useState("");

  const add = ()=>{ if(!mVal)return; onSave([...data,{id:uid(),date:todayStr(),type:mType,value:+mVal,unit:MU[mType]}]); setMVal(""); };

  const latest = MT.reduce((a,t)=>{ const l=data.filter(m=>m.type===t).slice(-1)[0]; if(l)a[t]=l; return a; },{});

  const wt = data.filter(m=>m.type==="Weight").slice(-20).map(m=>({date:m.date.slice(5),v:m.value}));
  const bf = data.filter(m=>m.type==="Body Fat %").slice(-20).map(m=>({date:m.date.slice(5),v:m.value}));

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }} className="fade-up">
        <div>
          <h2 style={{ fontFamily:F.display, fontSize:38, fontWeight:600, color:C.cream, letterSpacing:"-0.02em" }}>Body Stats</h2>
          <p style={{ fontSize:13, color:C.muted2, marginTop:6 }}>Measure everything. Trust the trend, not the day.</p>
        </div>
        <div style={{ display:"flex", gap:10, alignItems:"flex-end" }}>
          <div><Label>Metric</Label><Sel value={mType} onChange={e=>setMType(e.target.value)} style={{ width:160 }}>{MT.map(t=><option key={t}>{t}</option>)}</Sel></div>
          <div><Label>Value ({MU[mType]})</Label><Inp type="number" placeholder="0.0" value={mVal} onChange={e=>setMVal(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} style={{ width:110 }}/></div>
          <Btn gold sm onClick={add} style={{ padding:"11px 18px" }}>Log</Btn>
        </div>
      </div>

      {Object.keys(latest).length>0&&(
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))", gap:10, marginBottom:16 }} className="stagger">
          {Object.entries(latest).map(([type,m])=>{
            const first=data.filter(d=>d.type===type)[0];
            const delta=first&&m.id!==first.id?(m.value-first.value).toFixed(1):null;
            return (
              <div key={type} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:"16px", textAlign:"center", transition:"all 0.15s" }}
                onMouseEnter={e=>e.currentTarget.style.borderColor=C.borderHi}
                onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                <Label>{type}</Label>
                <div style={{ fontFamily:F.display, fontSize:30, fontWeight:700, color:MC[type]||C.gold, lineHeight:1 }}>{m.value}</div>
                <div style={{ fontSize:10, color:C.muted2, marginTop:3 }}>{m.unit}</div>
                {delta&&delta!=="0.0"&&<div style={{ fontSize:10, marginTop:5, color:parseFloat(delta)<0?C.success:C.danger, fontWeight:600 }}>{parseFloat(delta)>0?"+":""}{delta}</div>}
              </div>
            );
          })}
        </div>
      )}

      {wt.length>1&&(
        <div style={{ display:"grid", gridTemplateColumns:bf.length>1?"1fr 1fr":"1fr", gap:14, marginBottom:16 }} className="fade-up">
          <Card style={{ cursor:"default" }} className="">
            <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:16 }}>Weight Trend</div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={wt}>
                <defs><linearGradient id="wtG2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.gold} stopOpacity={0.25}/><stop offset="95%" stopColor={C.gold} stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false} interval={Math.floor(wt.length/5)}/>
                <YAxis domain={["auto","auto"]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
                <Tooltip content={<Tip/>}/>
                <Area type="monotone" dataKey="v" name="kg" stroke={C.gold} strokeWidth={2} fill="url(#wtG2)" dot={{fill:C.gold,r:2,strokeWidth:0}}/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          {bf.length>1&&(
            <Card style={{ cursor:"default" }} className="">
              <div style={{ fontFamily:F.display, fontSize:17, fontWeight:600, color:C.cream, marginBottom:16 }}>Body Fat %</div>
              <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={bf}>
                  <defs><linearGradient id="bfG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.danger} stopOpacity={0.25}/><stop offset="95%" stopColor={C.danger} stopOpacity={0}/></linearGradient></defs>
                  <XAxis dataKey="date" stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
                  <YAxis domain={["auto","auto"]} stroke="transparent" tick={{fill:C.muted2,fontSize:9}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<Tip/>}/>
                  <Area type="monotone" dataKey="v" name="%" stroke={C.danger} strokeWidth={2} fill="url(#bfG)" dot={{fill:C.danger,r:2,strokeWidth:0}}/>
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:8 }} className="stagger">
        {data.length===0&&<Empty msg="No measurements yet. Log your first."/>}
        {[...data].reverse().slice(0,30).map(m=>(
          <Card key={m.id}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                <Badge color={MC[m.type]||C.gold}>{m.type}</Badge>
                <span style={{ fontFamily:F.display, fontSize:26, fontWeight:700, color:C.cream }}>{m.value} <span style={{ fontSize:13, color:C.muted2, fontWeight:400 }}>{m.unit}</span></span>
              </div>
              <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                <span style={{ fontSize:11, color:C.muted2 }}>{m.date}</span>
                <Del onClick={()=>onSave(data.filter(d=>d.id!==m.id))}/>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   GOALS
══════════════════════════════════════════════════════════ */
function Goals({ data, onSave }) {
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ text:"", current:"", target:"", unit:"" });
  const sf = (k,v)=>setF(p=>({...p,[k]:v}));

  const add = ()=>{
    if(!f.text.trim())return;
    onSave([...data,{id:uid(),text:f.text,current:+f.current||0,target:+f.target||null,unit:f.unit,done:false,created:todayStr()}]);
    setF({text:"",current:"",target:"",unit:""});setShow(false);
  };

  const active = data.filter(g=>!g.done);
  const done = data.filter(g=>g.done);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }} className="fade-up">
        <div>
          <h2 style={{ fontFamily:F.display, fontSize:38, fontWeight:600, color:C.cream, letterSpacing:"-0.02em" }}>Goals</h2>
          <p style={{ fontSize:13, color:C.muted2, marginTop:6 }}>What you track, you achieve.</p>
        </div>
        <Btn gold sm onClick={()=>setShow(!show)}>{show?"Cancel":"+ Add Goal"}</Btn>
      </div>

      {show&&(
        <Card style={{ marginBottom:16, cursor:"default", border:`1px solid ${C.borderHi}`, boxShadow:`0 0 30px ${C.goldGlow}` }} className="fade-up">
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:12, marginBottom:14 }}>
            <div><Label>Goal</Label><Inp placeholder="e.g. Reach 75kg" value={f.text} onChange={e=>sf("text",e.target.value)}/></div>
            <div><Label>Current</Label><Inp type="number" placeholder="0" value={f.current} onChange={e=>sf("current",e.target.value)}/></div>
            <div><Label>Target</Label><Inp type="number" placeholder="100" value={f.target} onChange={e=>sf("target",e.target.value)}/></div>
            <div><Label>Unit</Label><Inp placeholder="kg, days…" value={f.unit} onChange={e=>sf("unit",e.target.value)}/></div>
          </div>
          <Btn gold sm onClick={add}>Add Goal</Btn>
        </Card>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:12 }} className="stagger">
        {active.length===0&&done.length===0&&<Empty msg="No goals set. Define what you're working toward."/>}
        {active.map(g=>{
          const pct = g.target?Math.min(100,Math.round((g.current/g.target)*100)):null;
          return (
            <Card key={g.id} glow={pct>=100}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:pct!==null?16:0 }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:600, color:C.cream, marginBottom:5 }}>{g.text}</div>
                  {g.target&&<div style={{ fontSize:12, color:C.muted2 }}>{g.current} / {g.target} {g.unit}</div>}
                </div>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <Btn success sm onClick={()=>onSave(data.map(x=>x.id===g.id?{...x,done:true}:x))}>✓ Done</Btn>
                  <Del onClick={()=>onSave(data.filter(x=>x.id!==g.id))}/>
                </div>
              </div>
              {pct!==null&&(
                <div>
                  <div style={{ height:5, background:C.card2, borderRadius:99, overflow:"hidden", marginBottom:7 }}>
                    <div style={{ height:"100%", width:`${pct}%`, background:pct>=100?`linear-gradient(90deg,${C.success},${C.success}aa)`:`linear-gradient(90deg,${C.gold}80,${C.gold})`, borderRadius:99, transition:"width 0.7s cubic-bezier(0.16,1,0.3,1)", boxShadow:pct>=100?`0 0 10px ${C.success}50`:`0 0 10px ${C.goldGlow}` }}/>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontSize:12, color:pct>=100?C.success:C.muted2, fontWeight:pct>=100?600:400 }}>{pct>=100?"🎯 Complete!":pct+"% complete"}</span>
                    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <span style={{ fontSize:11, color:C.muted2 }}>Update:</span>
                      <Inp type="number" placeholder={String(g.current)} style={{ width:90, padding:"5px 10px", fontSize:12 }}
                        onBlur={e=>{ if(e.target.value){ onSave(data.map(x=>x.id===g.id?{...x,current:+e.target.value}:x)); e.target.value=""; } }}/>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
        {done.length>0&&(
          <>
            <div style={{ fontSize:10, color:C.muted2, textTransform:"uppercase", letterSpacing:"0.13em", marginTop:10, paddingLeft:2 }}>Completed ({done.length})</div>
            {done.map(g=>(
              <div key={g.id} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:"14px 18px", display:"flex", justifyContent:"space-between", opacity:0.38 }}>
                <span style={{ fontSize:13, color:C.muted2, textDecoration:"line-through" }}>{g.text}</span>
                <div style={{ display:"flex", gap:12 }}>
                  <span style={{ fontSize:12, color:C.gold, cursor:"pointer" }} onClick={()=>onSave(data.map(x=>x.id===g.id?{...x,done:false}:x))}>Reopen</span>
                  <Del onClick={()=>onSave(data.filter(x=>x.id!==g.id))}/>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   TODOS
══════════════════════════════════════════════════════════ */
function Todos({ data, onSave }) {
  const [text, setText] = useState("");
  const [pri, setPri] = useState("med");
  const [filter, setFilter] = useState("all");

  const add = ()=>{ if(!text.trim())return; onSave([...data,{id:uid(),text,priority:pri,done:false,created:todayStr()}]); setText(""); };

  const PC = { high:C.danger, med:C.warn, low:C.muted2 };
  const PO = { high:0, med:1, low:2 };
  const active = data.filter(t=>!t.done).sort((a,b)=>PO[a.priority]-PO[b.priority]);
  const done = data.filter(t=>t.done);
  const vis = filter==="done"?done:filter==="high"?active.filter(t=>t.priority==="high"):active;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }} className="fade-up">
        <div>
          <h2 style={{ fontFamily:F.display, fontSize:38, fontWeight:600, color:C.cream, letterSpacing:"-0.02em" }}>To-Do</h2>
          <p style={{ fontSize:13, color:C.muted2, marginTop:6 }}>{active.length} open · {done.length} completed</p>
        </div>
        {done.length>0&&<Btn ghost sm onClick={()=>onSave(data.filter(t=>!t.done))} style={{ color:C.muted2 }}>Clear done</Btn>}
      </div>

      <Card style={{ marginBottom:16, cursor:"default", border:`1px solid ${C.borderHi}`, boxShadow:`0 0 20px ${C.goldGlow}` }} className="fade-up">
        <div style={{ display:"flex", gap:10 }}>
          <Inp placeholder="What needs to get done?" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} style={{ flex:1 }}/>
          <Sel value={pri} onChange={e=>setPri(e.target.value)} style={{ width:130 }}>
            <option value="high">🔴 High</option>
            <option value="med">🟡 Medium</option>
            <option value="low">⚪ Low</option>
          </Sel>
          <Btn gold sm onClick={add} style={{ padding:"11px 20px" }}>Add</Btn>
        </div>
      </Card>

      <div style={{ display:"flex", gap:8, marginBottom:18 }} className="fade-up">
        {[["all","All tasks"],["high","High priority"],["done","Completed"]].map(([f,l])=>(
          <span key={f} onClick={()=>setFilter(f)} style={{
            fontSize:12, padding:"6px 14px", borderRadius:20, cursor:"pointer", transition:"all 0.15s",
            background:filter===f?C.gold:C.card, color:filter===f?"#050505":C.muted2,
            border:`1px solid ${filter===f?C.gold:C.border}`, fontWeight:filter===f?600:400,
            boxShadow:filter===f?`0 0 14px ${C.goldGlow}`:"none",
          }}>{l}</span>
        ))}
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:7 }} className="stagger">
        {vis.length===0&&<Empty msg={filter==="done"?"Nothing completed yet.":"No tasks here."}/>}
        {vis.map(t=>(
          <div key={t.id} style={{
            background:C.card, border:`1px solid ${C.border}`, borderRadius:13, padding:"13px 18px",
            display:"flex", alignItems:"center", gap:14, opacity:t.done?0.35:1, transition:"all 0.15s",
          }}
          onMouseEnter={e=>e.currentTarget.style.borderColor=C.borderHi}
          onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
            <div onClick={()=>onSave(data.map(x=>x.id===t.id?{...x,done:!x.done}:x))} style={{
              width:20, height:20, borderRadius:6, flexShrink:0, cursor:"pointer", transition:"all 0.15s",
              border:t.done?"none":`2px solid ${PC[t.priority]}`,
              background:t.done?C.muted2:"transparent",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:11, color:"#050505",
              boxShadow:t.done?"none":`0 0 8px ${PC[t.priority]}50`,
            }}>{t.done?"✓":""}</div>
            <span style={{ flex:1, fontSize:13, color:t.done?C.muted2:C.cream, textDecoration:t.done?"line-through":"none" }}>{t.text}</span>
            {!t.done&&(
              <span style={{ fontSize:10, color:PC[t.priority], fontWeight:600, background:`${PC[t.priority]}12`, border:`1px solid ${PC[t.priority]}22`, padding:"3px 10px", borderRadius:12, flexShrink:0, textTransform:"capitalize", letterSpacing:"0.05em" }}>
                {t.priority}
              </span>
            )}
            <Del onClick={()=>onSave(data.filter(x=>x.id!==t.id))}/>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════ */
export default function App() {
  const [view, setView] = useState("login");
  const [user, setUser] = useState("");
  const [tab, setTab] = useState("overview");
  const [profile, setProfile] = useState(null);
  const [data, setData] = useState({ todos:[], goals:[], workouts:[], sleep:[], metrics:[], nutrition:[] });

  const load = (u) => {
    const d = {
      todos:     db.get(pfx(u,"todos"))     || [],
      goals:     db.get(pfx(u,"goals"))     || [],
      workouts:  db.get(pfx(u,"workouts"))  || [],
      sleep:     db.get(pfx(u,"sleep"))     || [],
      metrics:   db.get(pfx(u,"metrics"))   || [],
      nutrition: db.get(pfx(u,"nutrition")) || [],
    };
    setData(d);
    const p = db.get(pfx(u,"profile"));
    setProfile(p);
    return p;
  };

  const handleLogin   = (u) => { setUser(u); const p = load(u); setView(p?"dash":"onboard"); };
  const handleNewUser = (u) => { setUser(u); load(u); setView("onboard"); };
  const handleOnboard = (p) => {
    db.set(pfx(user,"profile"), p);
    const startMetrics = [{ id:uid(), date:todayStr(), type:"Weight", value:p.weight, unit:"kg" }];
    if (p.bodyFat) startMetrics.push({ id:uid(), date:todayStr(), type:"Body Fat %", value:p.bodyFat, unit:"%" });
    db.set(pfx(user,"metrics"), startMetrics);
    setData(d=>({...d,metrics:startMetrics}));
    setProfile(p);
    setView("dash");
  };
  const handleLogout = () => { setView("login"); setUser(""); setProfile(null); setTab("overview"); };

  const save = (key) => (d) => {
    setData(p => ({ ...p, [key]: d }));
    db.set(pfx(user, key), d);
  };

  if (view==="login")   return <Login   onLogin={handleLogin} onNewUser={handleNewUser}/>;
  if (view==="onboard") return <Onboard onDone={handleOnboard}/>;

  const tabs = {
    overview:  <Overview  user={user} profile={profile} nutrition={data.nutrition} workouts={data.workouts} sleep={data.sleep} metrics={data.metrics}/>,
    nutrition: <Nutrition data={data.nutrition} onSave={save("nutrition")} profile={profile}/>,
    workouts:  <Workouts  data={data.workouts}  onSave={save("workouts")}/>,
    sleep:     <Sleep     data={data.sleep}     onSave={save("sleep")}/>,
    body:      <Body      data={data.metrics}   onSave={save("metrics")}/>,
    goals:     <Goals     data={data.goals}     onSave={save("goals")}/>,
    todos:     <Todos     data={data.todos}     onSave={save("todos")}/>,
  };

  return (
    <>
      <style>{GCSS}</style>
      <div style={{ display:"flex", minHeight:"100vh", background:C.bg }}>
        <Sidebar tab={tab} setTab={t=>{setTab(t);}} user={user} profile={profile} onLogout={handleLogout}/>
        <main style={{ flex:1, padding:"36px 44px", overflow:"auto", maxWidth:"calc(100vw - 218px)" }}>
          <div key={tab}>{tabs[tab]}</div>
        </main>
      </div>
    </>
  );
}
