import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Leaf, Scan, MapPin, Gift, BarChart3, Home, Camera, Sparkles, Truck,
  Recycle, CheckCircle2, Clock, ArrowRight, ArrowLeft, Sun, Moon, Phone as PhoneIcon,
  Mail, Trophy, TreePine, Smartphone, Wifi, Ticket, ShirtIcon, Coins,
  Navigation, Package, Users, Settings, TrendingUp, Cloud, Star, Send,
  ChevronRight, Plus, Route, Calendar, Activity, ShieldCheck, Wind, Award,
  CircleDollarSign, X, Bot, ImageIcon, Zap, Bell, Search, Layers, Target,
  Shirt, LayoutDashboard, Globe, Menu, Compass,
} from "lucide-react";

/* =========================================================================
   EcoCollect AI — AI-powered waste collection & recycling for East Legon, Accra
   Single-file clickable MVP. Resident app · Collector dashboard · Admin console
   · WhatsApp bot. Shared live state links the roles together.
   ========================================================================= */

const GHS = (n) => "₵" + Number(n).toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 1 });
const uid = () => "ECO-" + (2406 + Math.floor(Math.random() * 9)) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();

/* ---- Waste taxonomy (what "Gemini Vision" returns) ---- */
const WASTE = {
  plastic:   { label: "Plastic bottles (PET)", emoji: "🧴", value: 1.2, co2: 1.5, color: "#22C55E" },
  paper:     { label: "Paper & newsprint",     emoji: "📰", value: 0.5, co2: 0.9, color: "#0EA5E9" },
  cardboard: { label: "Cardboard",             emoji: "📦", value: 0.6, co2: 1.1, color: "#F59E0B" },
  aluminum:  { label: "Aluminium cans",        emoji: "🥫", value: 3.4, co2: 8.1, color: "#8B5CF6" },
  glass:     { label: "Glass bottles",         emoji: "🍾", value: 0.4, co2: 0.3, color: "#14B8A6" },
  organic:   { label: "Organic / food waste",  emoji: "🍃", value: 0.2, co2: 0.6, color: "#84CC16" },
  ewaste:    { label: "E-waste",               emoji: "🔌", value: 5.0, co2: 12.0, color: "#EF4444" },
};

/* ---- Scan presets: simulate Gemini Vision classification output ---- */
const SCAN_PRESETS = [
  { type: "plastic",   weight: 2.4, confidence: 0.97, items: "12 PET bottles" },
  { type: "aluminum",  weight: 0.9, confidence: 0.94, items: "18 drink cans" },
  { type: "cardboard", weight: 3.1, confidence: 0.91, items: "4 flattened boxes" },
  { type: "paper",     weight: 1.6, confidence: 0.89, items: "Mixed office paper" },
  { type: "glass",     weight: 4.2, confidence: 0.96, items: "9 glass bottles" },
  { type: "organic",   weight: 5.5, confidence: 0.88, items: "Kitchen scraps" },
];
const pointsFor = (p) => Math.round((WASTE[p.type].value * p.weight + p.weight * 4) * 5);

/* ---- Demo collectors ---- */
const SEED_COLLECTORS = [
  { id: "c1", name: "Kwame Asante", vehicle: "Cargo van", plate: "GR 4821-22", rating: 4.9, jobs: 1284, zone: "American House", status: "Available", avatar: "🧑🏾‍🔧", kg: 142 },
  { id: "c2", name: "Akosua Boateng", vehicle: "Electric tricycle", plate: "GE 1190-23", rating: 4.8, jobs: 967, zone: "Adjiringanor", status: "On a job", avatar: "👩🏾‍🔧", kg: 98 },
  { id: "c3", name: "Yaw Darko", vehicle: "Pickup truck", plate: "GT 7733-21", rating: 4.7, jobs: 642, zone: "Shiashie", status: "Available", avatar: "🧑🏿‍🌾", kg: 76 },
];

const ZONES = ["American House", "Adjiringanor", "Bawaleshie", "Shiashie", "Trasacco", "Boundary Rd"];

/* ---- Seed pickups (already in the system) ---- */
const SEED_PICKUPS = [
  { id: "ECO-2406-7A2C", type: "plastic", weight: 2.4, zone: "American House", address: "12 Lagos Ave, American House", status: "Completed", collector: "Kwame Asante", points: 90, when: "Today, 9:20 AM", res: "Ama Mensah" },
  { id: "ECO-2407-K9PL", type: "aluminum", weight: 0.9, zone: "Adjiringanor", address: "Block C, Adjiringanor Rd", status: "En route", collector: "Akosua Boateng", points: 75, when: "Today, 11:40 AM", res: "Kojo Owusu" },
  { id: "ECO-2406-M3XQ", type: "cardboard", weight: 3.1, zone: "Shiashie", address: "Shiashie Market lane 4", status: "Requested", collector: null, points: 110, when: "Today, 1:00 PM", res: "Efua Sarpong" },
  { id: "ECO-2408-B1WD", type: "glass", weight: 4.2, zone: "Trasacco", address: "Trasacco Valley gate 2", status: "Requested", collector: null, points: 120, when: "Today, 2:30 PM", res: "Nana Adjei" },
];

/* ---- Rewards catalog ---- */
const REWARDS = [
  { id: "r1", name: "₵5 Airtime", sub: "MTN · Telecel · AT", cost: 500, icon: Smartphone, tint: "#22C55E" },
  { id: "r2", name: "1GB Data bundle", sub: "Any network", cost: 800, icon: Wifi, tint: "#0EA5E9" },
  { id: "r3", name: "₵20 Shop voucher", sub: "Melcom · ShopRite", cost: 1800, icon: Ticket, tint: "#F59E0B" },
  { id: "r4", name: "EcoCollect tote", sub: "Recycled cotton", cost: 2200, icon: Shirt, tint: "#8B5CF6" },
  { id: "r5", name: "Plant a tree", sub: "Aburi reforestation", cost: 1500, icon: TreePine, tint: "#14B8A6" },
  { id: "r6", name: "₵50 Cash to MoMo", sub: "Instant transfer", cost: 4500, icon: CircleDollarSign, tint: "#EF4444" },
];

/* ---- Admin analytics datasets ---- */
const COLLECTION_TREND = [
  { m: "Jan", kg: 4200, pickups: 380 }, { m: "Feb", kg: 5100, pickups: 460 },
  { m: "Mar", kg: 6300, pickups: 540 }, { m: "Apr", kg: 7800, pickups: 690 },
  { m: "May", kg: 9400, pickups: 820 }, { m: "Jun", kg: 11600, pickups: 980 },
];
const PARTICIPATION = ZONES.map((z, i) => ({ zone: z.split(" ")[0], rate: [82, 74, 68, 61, 88, 57][i] }));
const CO2_TREND = COLLECTION_TREND.map((d) => ({ m: d.m, t: Math.round(d.kg * 1.6 / 1000 * 10) / 10 }));

/* ========================== Small UI primitives ========================== */
function Btn({ children, onClick, variant = "primary", size = "md", icon: Icon, full, disabled, type = "button" }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`ec-btn ec-btn-${variant} ec-btn-${size} ${full ? "ec-btn-full" : ""}`}>
      {Icon && <Icon size={size === "sm" ? 15 : 17} strokeWidth={2.4} />}
      {children}
    </button>
  );
}
function Card({ children, className = "", onClick, hover }) {
  return <div onClick={onClick} className={`ec-card ${hover ? "ec-card-hover" : ""} ${className}`}>{children}</div>;
}
function Badge({ children, tone = "green" }) {
  return <span className={`ec-badge ec-badge-${tone}`}>{children}</span>;
}
function Ring({ value, size = 64, label, sub }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r, off = c - (value / 100) * c;
  return (
    <div className="ec-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ec-ring-bg" strokeWidth="6" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} className="ec-ring-fg" strokeWidth="6" fill="none"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="ec-ring-c"><b>{label}</b><span>{sub}</span></div>
    </div>
  );
}
const STATUS_TONE = { Requested: "amber", Assigned: "blue", "En route": "blue", Completed: "green" };

/* ============================ LANDING (glassmorphism) ============================ */
function StoneBg({ dark }) {
  return (
    <svg className="ec-gl-stone" viewBox="0 0 620 620" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="stoneG" cx="48%" cy="38%" r="68%">
          <stop offset="0%" stopColor={dark ? "#46523f" : "#efe9dc"} />
          <stop offset="52%" stopColor={dark ? "#323c2d" : "#d3cab8"} />
          <stop offset="100%" stopColor={dark ? "#1d251c" : "#a99f8b"} />
        </radialGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <g filter="url(#soft)">
        <path d="M190 50 L470 86 L540 330 L432 560 L150 528 L80 296 Z" fill="url(#stoneG)" />
        <path d="M258 70 Q300 320 296 552" stroke={dark ? "#1f271d" : "#bdb4a0"} strokeWidth="3" fill="none" opacity=".45" />
        <path d="M392 92 Q360 320 352 540" stroke={dark ? "#4c5747" : "#ddd5c3"} strokeWidth="4" fill="none" opacity=".5" />
        <path d="M150 230 Q330 250 520 210" stroke={dark ? "#2a3326" : "#c8bfac"} strokeWidth="2" fill="none" opacity=".4" />
        <ellipse cx="318" cy="300" rx="120" ry="190" fill={dark ? "#3a4535" : "#f1ebde"} opacity=".25" />
      </g>
    </svg>
  );
}

const LANDING_CARDS = [
  { k: "resident", tag: "Residents", title: "RESIDENT DASHBOARD", icon: LayoutDashboard, c: "#22C55E" },
  { k: "collector", tag: "Collectors", title: "COLLECTOR FIELD APP", icon: Truck, c: "#0EA5E9" },
  { k: "admin", tag: "The city", title: "ADMIN & IMPACT", icon: Globe, c: "#8B5CF6" },
];

function Landing({ go, dark, setDark }) {
  const [hover, setHover] = useState(1);
  const scrollCards = () => document.getElementById("ec-gl-cards")?.scrollIntoView({ behavior: "smooth", block: "center" });
  return (
    <div className="ec-gl">
      <div className="ec-gl-frame">
        {/* top bar */}
        <header className="ec-gl-top">
          <div className="ec-gl-brand">
            <span className="ec-logo"><Leaf size={16} strokeWidth={2.6} /></span>
            <b>EcoCollect<i> AI</i></b>
          </div>
          <nav className="ec-gl-nav">
            <button className="ec-gl-pillbtn" onClick={scrollCards}><Layers size={14} /> Menu</button>
            <span className="ec-gl-dot" />
            <button className="ec-gl-pilllink" onClick={scrollCards}>Discover the platform</button>
          </nav>
          <div className="ec-gl-right">
            <button className="ec-gl-theme" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
            <button className="ec-gl-cta" onClick={() => go("whatsapp")}><span className="ec-gl-cta-dot"><Bot size={13} /></span> Chat to recycle</button>
          </div>
        </header>

        {/* hero */}
        <div className="ec-gl-hero">
          <div className="ec-gl-eyebrow"><Sparkles size={12} /> AI-powered · East Legon, Accra</div>
          <h1 className="ec-gl-word">EcoCollect<span>AI</span></h1>
          <p className="ec-gl-sub">Scan it. Book it. Recycle it. One intelligent system turning everyday waste into rewards and a cleaner city — for residents, collectors and administrators alike.</p>
        </div>

        {/* stone + glass cards */}
        <div className="ec-gl-stage">
          <StoneBg dark={dark} />
          <div className="ec-gl-cards" id="ec-gl-cards">
            {LANDING_CARDS.map((card, i) => (
              <button key={card.k} className={`ec-gl-card ${hover === i ? "up" : ""}`} style={{ "--cc": card.c }}
                onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => go(card.k)}>
                <span className="ec-gl-tag">{card.tag}</span>
                <span className="ec-gl-card-ic"><card.icon size={40} strokeWidth={1.7} /></span>
                <span className="ec-gl-card-title">{card.title}</span>
                <span className="ec-gl-card-go">Enter <ArrowRight size={14} strokeWidth={2.6} /></span>
              </button>
            ))}
          </div>
        </div>

        <footer className="ec-gl-foot">
          <span><span className="ec-dot-live" /> Live prototype · book a pickup as a resident and watch it reach a collector in real time</span>
          <span className="ec-gl-foot-tech">Next.js · Gemini Vision · Firebase · Google Maps · Recharts</span>
        </footer>
      </div>
    </div>
  );
}

/* ====================== Phone shell for mobile views ====================== */
function Phone({ children, onBack, title }) {
  return (
    <div className="ec-phone-wrap">
      <div className="ec-phone">
        <div className="ec-notch" />
        <div className="ec-phone-screen">{children}</div>
      </div>
    </div>
  );
}

/* ============================ RESIDENT DASHBOARD ============================ */
function ResidentDashboard({ shared, dark }) {
  const [view, setView] = useState("overview");
  const { points, pickups, addPickup, scans, addScan, redeem } = shared;
  const user = { name: "Ama Mensah", zone: "American House", avatar: "👩🏾" };
  const active = pickups.find((p) => p.res === "Ama Mensah" && p.status !== "Completed") || pickups.find((p) => p.res === "Ama Mensah");
  const nav = [
    { k: "overview", l: "Overview", icon: LayoutDashboard },
    { k: "scan", l: "Scan waste", icon: Scan },
    { k: "track", l: "Track pickup", icon: MapPin },
    { k: "rewards", l: "Rewards", icon: Gift },
    { k: "impact", l: "Impact", icon: BarChart3 },
  ];
  return (
    <DeskShell role="Resident" name={user.name} sub={`${user.zone}, East Legon`} avatar={user.avatar} nav={nav} view={view} setView={setView}>
      {view === "overview" && <ResOverview user={user} points={points} active={active} scans={scans} pickups={pickups} setView={setView} />}
      {view === "scan" && <div className="ec-dash-narrow"><div className="ec-phone-canvas"><ResScan addScan={addScan} addPickup={addPickup} user={user} setTab={setView} /></div></div>}
      {view === "track" && <ResTrack active={active} dark={dark} setView={setView} />}
      {view === "rewards" && <ResRewards points={points} redeem={redeem} />}
      {view === "impact" && <ResImpact scans={scans} pickups={pickups} dark={dark} />}
    </DeskShell>
  );
}

function ResOverview({ user, points, active, scans, pickups, setView }) {
  const mine = pickups.filter((p) => p.res === "Ama Mensah");
  const kg = (72 + mine.reduce((a, b) => a + b.weight, 0) + scans.reduce((a, b) => a + b.weight, 0)).toFixed(1);
  const co2 = (115 + scans.reduce((a, b) => a + WASTE[b.type].co2 * b.weight, 0) + mine.reduce((a, b) => a + WASTE[b.type].co2 * b.weight, 0)).toFixed(0);
  return (
    <div className="ec-ro ec-fade">
      <div className="ec-ro-head">
        <div>
          <span className="ec-hello">Akwaaba,</span>
          <h2>{user.name.split(" ")[0]} {user.avatar}</h2>
          <span className="ec-zone"><MapPin size={12} /> {user.zone}, East Legon</span>
        </div>
        <div className="ec-ro-head-r">
          <button className="ec-bell"><Bell size={18} /><i /></button>
          <Btn icon={Scan} onClick={() => setView("scan")}>Scan waste</Btn>
        </div>
      </div>

      <div className="ec-ro-grid">
        <div className="ec-points-card ec-ro-points">
          <div className="ec-points-glow" />
          <div className="ec-points-head"><Coins size={16} /> EcoPoints balance</div>
          <div className="ec-points-num">{points.toLocaleString()}</div>
          <div className="ec-points-row">
            <span>≈ {GHS(points / 100)} value</span>
            <button className="ec-points-cta" onClick={() => setView("rewards")}>Redeem <ArrowRight size={13} /></button>
          </div>
        </div>
        <Card className="ec-ro-stat" hover onClick={() => setView("impact")}><span className="ec-ro-stat-ic g"><Recycle size={17} /></span><b>{kg}kg</b><span>Recycled</span></Card>
        <Card className="ec-ro-stat" hover onClick={() => setView("impact")}><span className="ec-ro-stat-ic b"><Cloud size={17} /></span><b>{co2}kg</b><span>CO₂ avoided</span></Card>
        <Card className="ec-ro-stat"><span className="ec-ro-stat-ic am"><Trophy size={17} /></span><b>Top 8%</b><span>In East Legon</span></Card>
      </div>

      <div className="ec-ro-cols">
        <div className="ec-ro-col">
          <div className="ec-sec-h"><h3>Active pickup</h3>{active && <Badge tone={STATUS_TONE[active.status]}>{active.status}</Badge>}</div>
          {active ? (
            <Card className="ec-active" hover onClick={() => setView("track")}>
              <div className="ec-active-l">
                <div className="ec-wtag" style={{ "--wt": WASTE[active.type].color }}>{WASTE[active.type].emoji}</div>
                <div><b>{active.id}</b><span>{active.weight}kg {WASTE[active.type].label} · {active.when}</span></div>
              </div>
              <span className="ec-active-go">Track <ArrowRight size={14} /></span>
            </Card>
          ) : <div className="ec-empty">No active pickup. Scan an item to book one.</div>}

          <div className="ec-sec-h"><h3>Community challenge</h3></div>
          <Card className="ec-challenge">
            <div className="ec-chal-top"><Trophy size={16} /> Plastic-Free July <Badge tone="amber">+250 pts</Badge></div>
            <div className="ec-chal-bar"><div style={{ width: "68%" }} /></div>
            <span className="ec-chal-sub">East Legon recycled 6.8t of 10t · 68% there</span>
          </Card>
        </div>

        <Card className="ec-panel ec-ro-recent">
          <div className="ec-panel-h"><h3>Recent scans</h3><button className="ec-link sm" onClick={() => setView("scan")}>New scan</button></div>
          {scans.length === 0 && <div className="ec-empty">Nothing yet — your AI-classified items will appear here with the points you earned.</div>}
          {scans.slice(0, 5).map((s, i) => (
            <div key={i} className="ec-hist">
              <div className="ec-wtag sm" style={{ "--wt": WASTE[s.type].color }}>{WASTE[s.type].emoji}</div>
              <div className="ec-hist-mid"><b>{WASTE[s.type].label}</b><span>{s.weight}kg · {Math.round(s.confidence * 100)}% match</span></div>
              <div className="ec-hist-pts">+{s.points}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function ResScan({ addScan, addPickup, user, setTab }) {
  const [stage, setStage] = useState("pick"); // pick → analyzing → result → booked
  const [result, setResult] = useState(null);
  const [pid, setPid] = useState(null);
  const [slot, setSlot] = useState("Today, 2–4 PM");
  const fileRef = useRef();

  const run = (preset) => {
    setResult({ ...preset, points: pointsFor(preset) });
    setStage("analyzing");
    setTimeout(() => setStage("result"), 2200);
  };
  const confirmScan = () => { addScan(result); };
  const book = () => {
    const id = uid();
    setPid(id);
    addPickup({
      id, type: result.type, weight: result.weight, zone: user.zone,
      address: "12 Lagos Ave, " + user.zone, status: "Requested", collector: null,
      points: result.points, when: slot, res: user.name,
    });
    setStage("booked");
  };

  if (stage === "analyzing") return (
    <div className="ec-scan-analyze">
      <div className="ec-scan-frame">
        <div className="ec-scan-emoji">{WASTE[result.type].emoji}</div>
        <div className="ec-scan-beam" />
        <span className="ec-corner tl" /><span className="ec-corner tr" /><span className="ec-corner bl" /><span className="ec-corner br" />
      </div>
      <div className="ec-scan-stat"><Sparkles size={15} className="ec-spin" /> Gemini Vision analysing…</div>
      <div className="ec-scan-steps">
        <span className="done">Detecting objects ✓</span>
        <span className="done">Classifying material ✓</span>
        <span>Estimating weight & value…</span>
      </div>
    </div>
  );

  if (stage === "result") { const w = WASTE[result.type]; return (
    <div className="ec-scroll ec-fade">
      <div className="ec-scan-hero" style={{ "--wt": w.color }}>
        <div className="ec-scan-big">{w.emoji}</div>
        <div className="ec-conf-pill"><ShieldCheck size={13} /> {Math.round(result.confidence * 100)}% confidence</div>
      </div>
      <h2 className="ec-scan-title">{w.label}</h2>
      <span className="ec-scan-items">{result.items}</span>
      <div className="ec-result-grid">
        <div><span>Est. weight</span><b>{result.weight} kg</b></div>
        <div><span>Recycling value</span><b>{GHS(w.value * result.weight)}</b></div>
        <div><span>You'll earn</span><b className="g">+{result.points} pts</b></div>
        <div><span>CO₂ avoided</span><b>{(w.co2 * result.weight).toFixed(1)} kg</b></div>
      </div>
      <div className="ec-slot-h">Choose a pickup window</div>
      <div className="ec-slots">
        {["Today, 2–4 PM", "Today, 4–6 PM", "Tomorrow, 9–11 AM"].map((s) => (
          <button key={s} className={`ec-chip ${slot === s ? "on" : ""}`} onClick={() => setSlot(s)}>{s}</button>
        ))}
      </div>
      <div className="ec-stick">
        <Btn full icon={Truck} onClick={() => { confirmScan(); book(); }}>Schedule pickup · {GHS(w.value * result.weight)}</Btn>
        <button className="ec-link" onClick={() => setStage("pick")}>Scan another item</button>
      </div>
    </div>
  ); }

  if (stage === "booked") return (
    <div className="ec-booked ec-fade">
      <div className="ec-booked-ic"><CheckCircle2 size={46} strokeWidth={2.2} /></div>
      <h2>Pickup booked!</h2>
      <p>A nearby collector will be assigned shortly. You earned <b>+{result.points} EcoPoints</b>.</p>
      <div className="ec-pid">{pid}</div>
      <div className="ec-booked-meta"><span><Clock size={13} /> {slot}</span><span><MapPin size={13} /> {user.zone}</span></div>
      <Btn full icon={MapPin} onClick={() => setTab("track")}>Track my collector</Btn>
      <button className="ec-link" onClick={() => setStage("pick")}>Scan something else</button>
    </div>
  );

  return (
    <div className="ec-scroll ec-fade">
      <div className="ec-screen-h"><h2>AI Waste Scanner</h2><p>Point your camera at the waste — our model classifies the material, weight and recycling value instantly.</p></div>
      <button className="ec-camera" onClick={() => run(SCAN_PRESETS[Math.floor(Math.random() * SCAN_PRESETS.length)])}>
        <div className="ec-camera-inner"><Camera size={30} /><span>Open camera & scan</span></div>
        <span className="ec-corner tl" /><span className="ec-corner tr" /><span className="ec-corner bl" /><span className="ec-corner br" />
      </button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={() => run(SCAN_PRESETS[Math.floor(Math.random() * SCAN_PRESETS.length)])} />
      <button className="ec-upload" onClick={() => fileRef.current?.click()}><ImageIcon size={16} /> Upload a photo instead</button>
      <div className="ec-or">or try a sample</div>
      <div className="ec-samples">
        {SCAN_PRESETS.map((p, i) => (
          <button key={i} className="ec-sample" onClick={() => run(p)} style={{ "--wt": WASTE[p.type].color }}>
            <span>{WASTE[p.type].emoji}</span><b>{WASTE[p.type].label.split(" ")[0]}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

function ResTrack({ active, dark, setView }) {
  if (!active) return (
    <div className="ec-empty-lg ec-fade">
      <Truck size={46} strokeWidth={1.8} />
      <h3>No active pickup</h3>
      <p>Scan an item and book a collection to see your collector live on the map here.</p>
      {setView && <Btn icon={Scan} onClick={() => setView("scan")}>Scan waste</Btn>}
    </div>
  );
  const steps = ["Requested", "Assigned", "En route", "Completed"];
  const cur = steps.indexOf(active.status);
  const w = WASTE[active.type];
  return (
    <div className="ec-stack ec-fade">
      <div className="ec-dash-h">
        <div><h2>Track pickup</h2><p>Follow your collector to your door in real time.</p></div>
        <Badge tone={STATUS_TONE[active.status]}>{active.status}</Badge>
      </div>
      <div className="ec-track-lg">
        <Card className="ec-panel ec-track-map-lg">
          <MapCanvas dark={dark} animate={active.status === "En route" || active.status === "Assigned"} />
          <div className="ec-map-card">
            <div className="ec-map-driver">
              <div className="ec-driver-av">{active.collector ? "🧑🏾‍🔧" : "⏳"}</div>
              <div><b>{active.collector || "Finding a collector…"}</b><span>{active.collector ? "Cargo van · ⭐ 4.9" : "Usually under 2 min"}</span></div>
              {active.collector && <a className="ec-call" href="#"><PhoneIcon size={15} /></a>}
            </div>
          </div>
          {active.status === "En route" && <div className="ec-eta">ETA 7 min</div>}
        </Card>
        <Card className="ec-panel ec-track-side">
          <div className="ec-track-h">
            <div className="ec-wtag" style={{ "--wt": w.color }}>{w.emoji}</div>
            <div><b>{active.id}</b><span>{active.weight}kg {w.label}</span></div>
          </div>
          <div className="ec-timeline">
            {steps.map((s, i) => (
              <div key={s} className={`ec-tl-step ${i <= cur ? "done" : ""} ${i === cur ? "now" : ""}`}>
                <span className="ec-tl-dot">{i < cur ? <CheckCircle2 size={14} /> : i === cur ? <Clock size={13} /> : i + 1}</span>
                <div><b>{s}</b><i>{["Pickup requested", "Collector assigned to your job", "On the way to you", "Waste collected & weighed"][i]}</i></div>
              </div>
            ))}
          </div>
          <div className="ec-track-meta">
            <div><Clock size={14} /> {active.when}</div>
            <div><MapPin size={14} /> {active.address}</div>
            <div><Coins size={14} /> +{active.points} EcoPoints on completion</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function MapCanvas({ dark, animate }) {
  return (
    <svg viewBox="0 0 360 300" className="ec-map-svg" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="300" fill={dark ? "#0c1410" : "#e9f3ec"} />
      {[60, 130, 200, 270].map((y) => <line key={y} x1="0" y1={y} x2="360" y2={y} stroke={dark ? "#162019" : "#dbe9df"} strokeWidth="1" />)}
      {[70, 160, 250].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="300" stroke={dark ? "#162019" : "#dbe9df"} strokeWidth="1" />)}
      <rect x="20" y="20" width="40" height="30" rx="4" fill={dark ? "#13201a" : "#d6e8db"} />
      <rect x="280" y="40" width="55" height="45" rx="4" fill={dark ? "#13201a" : "#d6e8db"} />
      <rect x="180" y="220" width="50" height="40" rx="4" fill={dark ? "#13201a" : "#d6e8db"} />
      <path className="ec-route" d="M 40 270 C 110 230, 130 160, 200 140 S 300 90, 320 50" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 9" />
      <g className="ec-home-pin"><circle cx="320" cy="50" r="9" fill="#0EA5E9" /><circle cx="320" cy="50" r="9" fill="none" stroke="#fff" strokeWidth="2" /></g>
      <g className={animate ? "ec-truck-marker move" : "ec-truck-marker"}>
        <circle r="13" fill="#22C55E" /><circle r="13" fill="none" stroke="#fff" strokeWidth="2.5" />
        <text x="-7" y="5" fontSize="13">🚚</text>
        <circle r="13" className="ec-pulse" fill="#22C55E" opacity="0.35" />
      </g>
    </svg>
  );
}

function ResRewards({ points, redeem }) {
  const [toast, setToast] = useState(null);
  const do_redeem = (r) => { if (points >= r.cost) { redeem(r.cost); setToast(r.name); setTimeout(() => setToast(null), 2400); } };
  return (
    <div className="ec-stack ec-fade">
      <div className="ec-dash-h">
        <div><h2>Rewards</h2><p>Spend EcoPoints on airtime, data, vouchers, eco-merch or plant a tree.</p></div>
        <div className="ec-rew-bal-lg"><Coins size={20} /><div><b>{points.toLocaleString()}</b><span>EcoPoints · ≈ {GHS(points / 100)}</span></div></div>
      </div>
      <div className="ec-rew-grid-lg">
        {REWARDS.map((r) => {
          const ok = points >= r.cost;
          return (
            <Card key={r.id} className="ec-rew-lg" hover>
              <span className="ec-rew-ic-lg" style={{ "--rt": r.tint }}><r.icon size={24} /></span>
              <b>{r.name}</b><i>{r.sub}</i>
              <button className={`ec-rew-btn-lg ${ok ? "" : "off"}`} onClick={() => do_redeem(r)}>
                {ok ? <>Redeem · {r.cost} pts</> : <>Need {r.cost} pts</>}
              </button>
            </Card>
          );
        })}
      </div>
      {toast && <div className="ec-toast-lg"><CheckCircle2 size={16} /> Redeemed {toast}! Check your phone shortly.</div>}
    </div>
  );
}

function ResImpact({ scans, pickups, dark }) {
  const mine = pickups.filter((p) => p.res === "Ama Mensah");
  const totalKg = mine.reduce((a, b) => a + b.weight, 0) + scans.reduce((a, b) => a + b.weight, 0);
  const co2 = scans.reduce((a, b) => a + WASTE[b.type].co2 * b.weight, 0) + mine.reduce((a, b) => a + WASTE[b.type].co2 * b.weight, 0);
  const kg = 72 + totalKg, totalCo2 = 115 + co2;
  const monthly = [{ m: "Feb", kg: 5 }, { m: "Mar", kg: 8 }, { m: "Apr", kg: 14 }, { m: "May", kg: 22 }, { m: "Jun", kg: Math.round(28 + totalKg) }];
  const byType = {};
  [...scans, ...mine].forEach((x) => { byType[x.type] = (byType[x.type] || 0) + x.weight; });
  let comp = Object.keys(byType).map((k) => ({ name: WASTE[k].label.split(" ")[0], v: +byType[k].toFixed(1), color: WASTE[k].color }));
  if (comp.length < 2) comp = [
    { name: "Plastic", v: 8, color: WASTE.plastic.color }, { name: "Glass", v: 5, color: WASTE.glass.color },
    { name: "Paper", v: 4, color: WASTE.paper.color }, { name: "Card", v: 3, color: WASTE.cardboard.color },
    { name: "Cans", v: 2, color: WASTE.aluminum.color },
  ];
  const c = dark ? "#22C55E" : "#16A34A";
  const axis = dark ? "#86968b" : "#6e7065", grid = dark ? "rgba(255,255,255,.08)" : "rgba(22,23,15,.08)";
  return (
    <div className="ec-stack ec-fade">
      <div className="ec-dash-h"><div><h2>Your impact</h2><p>Every pickup is weighed and converted into a verified climate contribution.</p></div></div>
      <div className="ec-kpis four">
        <Kpi icon={Recycle} label="Waste recycled" v={kg.toFixed(1) + "kg"} tint="#22C55E" delta="+18%" />
        <Kpi icon={Cloud} label="CO₂ avoided" v={totalCo2.toFixed(0) + "kg"} tint="#0EA5E9" delta="+22%" />
        <Kpi icon={TreePine} label="Trees-equivalent" v={Math.round(totalCo2 / 21)} tint="#14B8A6" />
        <Kpi icon={Trophy} label="Rank in East Legon" v="Top 8%" tint="#F59E0B" />
      </div>
      <div className="ec-grid2">
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>Monthly recycling (kg)</h3><Badge tone="green">Trending up</Badge></div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthly} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
              <defs><linearGradient id="ig" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c} stopOpacity={0.4} /><stop offset="100%" stopColor={c} stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 12, fill: axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: axis }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
              <Area type="monotone" dataKey="kg" stroke={c} strokeWidth={2.6} fill="url(#ig)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>What you recycle</h3></div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={comp} dataKey="v" nameKey="name" innerRadius={56} outerRadius={96} paddingAngle={2}>
                {comp.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="ec-legend">{comp.map((e) => <span key={e.name}><i style={{ background: e.color }} />{e.name}</span>)}</div>
        </Card>
      </div>
    </div>
  );
}

/* ============================ COLLECTOR APP ============================ */
function CollectorApp({ shared, dark }) {
  const [view, setView] = useState("queue");
  const { pickups, assign, advance } = shared;
  const me = SEED_COLLECTORS[0];
  const queue = pickups.filter((p) => p.status === "Requested");
  const mine = pickups.filter((p) => p.collector === me.name && p.status !== "Completed");
  const doneToday = pickups.filter((p) => p.collector === me.name && p.status === "Completed");
  const kgToday = doneToday.reduce((a, b) => a + b.weight, 0) + 142;
  const earned = doneToday.reduce((a, b) => a + WASTE[b.type].value * b.weight, 0) + 168;

  return (
    <DeskShell role="Collector" name={me.name} sub={`${me.vehicle} · ${me.plate}`} avatar={me.avatar}
      nav={[{ k: "queue", l: "Job queue", icon: Package }, { k: "active", l: "My jobs", icon: Truck }, { k: "route", l: "Route", icon: Route }, { k: "perf", l: "Performance", icon: Activity }]}
      view={view} setView={setView}>
      <div className="ec-kpis">
        <Kpi icon={Truck} label="Jobs today" v={doneToday.length + mine.length} tint="#22C55E" />
        <Kpi icon={Recycle} label="Kg collected" v={kgToday.toFixed(0)} tint="#0EA5E9" />
        <Kpi icon={CircleDollarSign} label="Earned today" v={GHS(earned)} tint="#F59E0B" />
        <Kpi icon={Star} label="Rating" v={me.rating} tint="#8B5CF6" />
      </div>

      {view === "queue" && (
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>Available pickups near you</h3><Badge tone="amber">{queue.length} waiting</Badge></div>
          {queue.length === 0 && <div className="ec-empty">No open jobs right now. New requests appear here instantly.</div>}
          {queue.map((p) => (
            <div key={p.id} className="ec-job">
              <div className="ec-wtag" style={{ "--wt": WASTE[p.type].color }}>{WASTE[p.type].emoji}</div>
              <div className="ec-job-mid"><b>{WASTE[p.type].label}</b><span><MapPin size={12} /> {p.address}</span><span className="ec-job-meta">{p.weight}kg · {p.when} · {GHS(WASTE[p.type].value * p.weight)}</span></div>
              <Btn size="sm" icon={CheckCircle2} onClick={() => { assign(p.id, me.name); setView("active"); }}>Accept</Btn>
            </div>
          ))}
        </Card>
      )}

      {view === "active" && (
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>My active jobs</h3></div>
          {mine.length === 0 && <div className="ec-empty">Accept a job from the queue to start collecting.</div>}
          {mine.map((p) => <ActiveJob key={p.id} p={p} advance={advance} />)}
        </Card>
      )}

      {view === "route" && (
        <Card className="ec-panel ec-route-panel">
          <div className="ec-panel-h"><h3>Optimised route · {mine.length || 3} stops</h3><Badge tone="blue">12.4 km · 38 min</Badge></div>
          <div className="ec-route-map"><MapCanvas dark={dark} animate /></div>
          <div className="ec-route-list">
            {(mine.length ? mine : SEED_PICKUPS).slice(0, 4).map((p, i) => (
              <div key={p.id} className="ec-route-stop"><span className="ec-stop-n">{i + 1}</span><div><b>{p.address}</b><span>{p.weight}kg · {WASTE[p.type].label}</span></div><Navigation size={15} /></div>
            ))}
          </div>
        </Card>
      )}

      {view === "perf" && <CollectorPerf dark={dark} />}
    </DeskShell>
  );
}

function ActiveJob({ p, advance }) {
  const [proof, setProof] = useState(false);
  const next = { Assigned: "En route", "En route": "Completed" }[p.status];
  return (
    <div className="ec-job stacked">
      <div className="ec-job-row">
        <div className="ec-wtag" style={{ "--wt": WASTE[p.type].color }}>{WASTE[p.type].emoji}</div>
        <div className="ec-job-mid"><b>{p.id}</b><span><MapPin size={12} /> {p.address}</span><span className="ec-job-meta">{p.weight}kg · {p.res}</span></div>
        <Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge>
      </div>
      {p.status === "En route" && (
        <button className={`ec-proof ${proof ? "got" : ""}`} onClick={() => setProof(true)}>
          {proof ? <><CheckCircle2 size={15} /> Proof-of-collection captured</> : <><Camera size={15} /> Capture proof photo</>}
        </button>
      )}
      {next && <Btn size="sm" full icon={next === "Completed" ? CheckCircle2 : Navigation}
        disabled={next === "Completed" && !proof}
        onClick={() => advance(p.id, next)}>
        {next === "En route" ? "Start route to customer" : "Complete & weigh"}
      </Btn>}
    </div>
  );
}

function CollectorPerf({ dark }) {
  const data = [{ d: "Mon", kg: 88 }, { d: "Tue", kg: 102 }, { d: "Wed", kg: 76 }, { d: "Thu", kg: 134 }, { d: "Fri", kg: 142 }, { d: "Sat", kg: 165 }];
  return (
    <Card className="ec-panel">
      <div className="ec-panel-h"><h3>This week</h3><Badge tone="green">+18% vs last week</Badge></div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#1d2a22" : "#eef4f0"} vertical={false} />
          <XAxis dataKey="d" tick={{ fontSize: 12, fill: dark ? "#7d8d83" : "#5c6b61" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: dark ? "#7d8d83" : "#5c6b61" }} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: dark ? "#13201a" : "#f1f7f3" }} contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
          <Bar dataKey="kg" radius={[8, 8, 0, 0]} fill="#22C55E" />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

/* ============================ ADMIN APP ============================ */
function AdminApp({ shared, dark }) {
  const [view, setView] = useState("overview");
  const { pickups, collectors } = shared;
  const c = { grid: dark ? "#1d2a22" : "#eef4f0", axis: dark ? "#7d8d83" : "#5c6b61" };
  const totalKg = COLLECTION_TREND.reduce((a, b) => a + b.kg, 0);
  const comp = Object.keys(WASTE).map((k) => ({ name: WASTE[k].label.split(" ")[0], v: Math.round(Math.random() * 0 + [28, 14, 16, 9, 11, 18, 4][Object.keys(WASTE).indexOf(k)]), color: WASTE[k].color }));

  return (
    <DeskShell role="Administrator" name="Operations · East Legon" sub="EcoCollect AI control centre" avatar="🛰️"
      nav={[{ k: "overview", l: "Overview", icon: BarChart3 }, { k: "users", l: "Users", icon: Users }, { k: "collectors", l: "Collectors", icon: Truck }, { k: "impact", l: "Climate", icon: Cloud }]}
      view={view} setView={setView}>

      {view === "overview" && <>
        <div className="ec-kpis four">
          <Kpi icon={Recycle} label="Total recycled" v={(totalKg / 1000).toFixed(1) + "t"} tint="#22C55E" delta="+24%" />
          <Kpi icon={Users} label="Active residents" v="4,180" tint="#0EA5E9" delta="+12%" />
          <Kpi icon={Package} label="Pickups (mo)" v="980" tint="#F59E0B" delta="+19%" />
          <Kpi icon={Cloud} label="CO₂ avoided" v="99.8t" tint="#8B5CF6" delta="+22%" />
        </div>
        <div className="ec-grid2">
          <Card className="ec-panel">
            <div className="ec-panel-h"><h3>Collection volume & pickups</h3><Badge tone="green">6 months</Badge></div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={COLLECTION_TREND} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22C55E" stopOpacity={0.35} /><stop offset="100%" stopColor="#22C55E" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
                <XAxis dataKey="m" tick={{ fontSize: 12, fill: c.axis }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: c.axis }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
                <Area type="monotone" dataKey="kg" stroke="#22C55E" strokeWidth={2.5} fill="url(#ag)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card className="ec-panel">
            <div className="ec-panel-h"><h3>Waste composition</h3></div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={comp} dataKey="v" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={2}>
                  {comp.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="ec-legend">{comp.map((e) => <span key={e.name}><i style={{ background: e.color }} />{e.name} {e.v}%</span>)}</div>
          </Card>
        </div>
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>Recycling participation by zone (%)</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={PARTICIPATION} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
              <XAxis dataKey="zone" tick={{ fontSize: 11, fill: c.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: c.axis }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: dark ? "#13201a" : "#f1f7f3" }} contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
              <Bar dataKey="rate" radius={[8, 8, 0, 0]} fill="#0EA5E9" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </>}

      {view === "users" && (
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>Residents</h3><div className="ec-search"><Search size={14} /><input placeholder="Search residents…" /></div></div>
          <table className="ec-table">
            <thead><tr><th>Name</th><th>Zone</th><th>Pickups</th><th>EcoPoints</th><th>Status</th></tr></thead>
            <tbody>
              {[["Ama Mensah", "American House", 24, "2,450"], ["Kojo Owusu", "Adjiringanor", 18, "1,920"], ["Efua Sarpong", "Shiashie", 31, "3,180"], ["Nana Adjei", "Trasacco", 12, "1,140"], ["Abena Osei", "Bawaleshie", 27, "2,760"]].map((r) => (
                <tr key={r[0]}><td><span className="ec-av">{r[0][0]}</span>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td className="g">{r[3]}</td><td><Badge tone="green">Active</Badge></td></tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {view === "collectors" && (
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>Collector network</h3><Btn size="sm" icon={Plus}>Onboard collector</Btn></div>
          <table className="ec-table">
            <thead><tr><th>Collector</th><th>Vehicle</th><th>Zone</th><th>Jobs</th><th>Kg today</th><th>Rating</th><th>Status</th></tr></thead>
            <tbody>
              {collectors.map((c2) => (
                <tr key={c2.id}><td><span className="ec-av big">{c2.avatar}</span>{c2.name}</td><td>{c2.vehicle}</td><td>{c2.zone}</td><td>{c2.jobs}</td><td>{c2.kg}</td><td>⭐ {c2.rating}</td>
                  <td><Badge tone={c2.status === "Available" ? "green" : "blue"}>{c2.status}</Badge></td></tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {view === "impact" && <>
        <div className="ec-kpis four">
          <Kpi icon={Cloud} label="CO₂ avoided" v="99.8t" tint="#22C55E" delta="+22%" />
          <Kpi icon={TreePine} label="Trees-equiv." v="4,752" tint="#14B8A6" delta="+22%" />
          <Kpi icon={Wind} label="Landfill diverted" v="62.4t" tint="#0EA5E9" delta="+24%" />
          <Kpi icon={Target} label="2026 goal" v="71%" tint="#F59E0B" />
        </div>
        <Card className="ec-panel">
          <div className="ec-panel-h"><h3>CO₂ emissions avoided (tonnes)</h3></div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={CO2_TREND} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 12, fill: c.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: c.axis }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
              <Line type="monotone" dataKey="t" stroke="#22C55E" strokeWidth={3} dot={{ r: 4, fill: "#22C55E" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </>}
    </DeskShell>
  );
}

function Kpi({ icon: Icon, label, v, tint, delta }) {
  return (
    <Card className="ec-kpi">
      <span className="ec-kpi-ic" style={{ "--kt": tint }}><Icon size={18} /></span>
      <div className="ec-kpi-v">{v}</div>
      <div className="ec-kpi-l">{label}{delta && <em><TrendingUp size={11} /> {delta}</em>}</div>
    </Card>
  );
}

function DeskShell({ role, name, sub, avatar, nav, view, setView, children }) {
  return (
    <div className="ec-desk">
      <aside className="ec-side">
        <div className="ec-brand sm"><span className="ec-logo"><Leaf size={16} strokeWidth={2.6} /></span>EcoCollect<i>AI</i></div>
        <div className="ec-side-user"><span className="ec-side-av">{avatar}</span><div><b>{name}</b><span>{sub}</span></div></div>
        <nav className="ec-side-nav">
          {nav.map((n) => (
            <button key={n.k} className={`ec-side-link ${view === n.k ? "on" : ""}`} onClick={() => setView(n.k)}>
              <n.icon size={17} strokeWidth={2.2} /> {n.l}
            </button>
          ))}
        </nav>
        <div className="ec-side-role"><span style={{ background: "#22C55E" }} /> {role} mode</div>
      </aside>
      <main className="ec-main"><div className="ec-main-inner">{children}</div></main>
    </div>
  );
}

/* ============================ WHATSAPP BOT ============================ */
function WhatsAppBot({ shared }) {
  const [msgs, setMsgs] = useState([
    { from: "bot", t: "👋 Hi! I'm the EcoCollect AI assistant. I can classify your waste and book a pickup — no app needed.", time: "9:01" },
    { from: "bot", t: "What would you like to do?", chips: ["📷 Send waste photo", "🚚 Book a pickup", "🎁 Check EcoPoints"], time: "9:01" },
  ]);
  const [typing, setTyping] = useState(false);
  const endRef = useRef();
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const botSay = (items, delay = 900) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, ...items.map((x) => ({ from: "bot", time: "9:0" + (m.length), ...x }))]); }, delay);
  };
  const userSay = (t) => setMsgs((m) => [...m, { from: "me", t, time: "9:0" + m.length }]);

  const handle = (action) => {
    if (action.startsWith("📷")) {
      userSay("📷 Photo sent");
      botSay([{ t: "Got it! Running Gemini Vision on your image…" }], 600);
      const p = SCAN_PRESETS[Math.floor(Math.random() * SCAN_PRESETS.length)];
      const pts = pointsFor(p);
      botSay([
        { t: `✅ Classified: *${WASTE[p.type].label}*\n• Confidence: ${Math.round(p.confidence * 100)}%\n• Est. weight: ${p.weight}kg\n• Recycling value: ${GHS(WASTE[p.type].value * p.weight)}\n• You'll earn: +${pts} EcoPoints` },
        { t: "Want me to schedule a pickup for this?", chips: ["✅ Yes, book it", "📷 Scan another"], meta: p },
      ], 2200);
    } else if (action.startsWith("✅ Yes")) {
      const id = uid();
      const p = SCAN_PRESETS[0];
      shared.addPickup({ id, type: p.type, weight: p.weight, zone: "American House", address: "12 Lagos Ave, American House", status: "Requested", collector: null, points: pointsFor(p), when: "Today, 2–4 PM", res: "Ama Mensah" });
      userSay("✅ Yes, book it");
      botSay([{ t: `🚚 Booked! Your pickup ID is *${id}*.\nA collector near American House will be assigned shortly. Track anytime by replying *TRACK*.` }], 1100);
    } else if (action.startsWith("🚚")) {
      userSay("🚚 Book a pickup");
      botSay([{ t: "Sure — which zone are you in?", chips: ["American House", "Adjiringanor", "Shiashie"] }], 800);
    } else if (ZONES.some((z) => action.includes(z.split(" ")[0]))) {
      userSay(action);
      botSay([{ t: `Great. Send me a 📷 photo of the waste and I'll classify it, or pick a window:`, chips: ["📷 Send waste photo", "Today 2–4 PM", "Tomorrow 9–11 AM"] }], 900);
    } else if (action.startsWith("🎁")) {
      userSay("🎁 Check EcoPoints");
      botSay([{ t: `You have *${shared.points.toLocaleString()} EcoPoints* 🎉 (≈ ${GHS(shared.points / 100)}).\nRedeem for airtime, data or plant a tree — reply *REWARDS*.`, chips: ["📷 Send waste photo", "🚚 Book a pickup"] }], 900);
    } else { userSay(action); botSay([{ t: "Booked into that window ✅. Anything else?", chips: ["📷 Send waste photo", "🎁 Check EcoPoints"] }], 800); }
  };

  return (
    <Phone>
      <div className="ec-wa">
        <div className="ec-wa-head">
          <span className="ec-wa-av"><Bot size={18} /></span>
          <div><b>EcoCollect AI</b><span>online · WhatsApp bot</span></div>
        </div>
        <div className="ec-wa-body">
          <div className="ec-wa-day">Today</div>
          {msgs.map((m, i) => (
            <div key={i} className={`ec-bubble ${m.from}`}>
              <div className="ec-bubble-t">{m.t.split("\n").map((l, j) => <span key={j}>{l.replace(/\*(.*?)\*/g, "$1")}<br /></span>)}</div>
              {m.chips && <div className="ec-wa-chips">{m.chips.map((ch) => <button key={ch} onClick={() => handle(ch)}>{ch}</button>)}</div>}
              <i className="ec-bubble-time">{m.time}</i>
            </div>
          ))}
          {typing && <div className="ec-bubble bot"><div className="ec-typing"><i /><i /><i /></div></div>}
          <div ref={endRef} />
        </div>
        <div className="ec-wa-input"><Smartphone size={16} /><span>Tap a quick reply above…</span><button><Send size={16} /></button></div>
      </div>
    </Phone>
  );
}

/* ============================ ROOT ============================ */
export default function App() {
  const [view, setView] = useState("landing");
  const [dark, setDark] = useState(false);
  const [points, setPoints] = useState(2450);
  const [pickups, setPickups] = useState(SEED_PICKUPS);
  const [scans, setScans] = useState([]);
  const [collectors] = useState(SEED_COLLECTORS);

  const shared = {
    points, pickups, scans, collectors,
    addScan: (s) => { setScans((x) => [s, ...x]); setPoints((p) => p + s.points); },
    addPickup: (p) => setPickups((x) => [p, ...x]),
    assign: (id, name) => setPickups((x) => x.map((p) => p.id === id ? { ...p, collector: name, status: "Assigned" } : p)),
    advance: (id, status) => setPickups((x) => x.map((p) => p.id === id ? { ...p, status } : p)),
    redeem: (cost) => setPoints((p) => Math.max(0, p - cost)),
  };

  const labels = { resident: "Resident App", collector: "Collector Dashboard", admin: "Admin Console", whatsapp: "WhatsApp Bot" };

  return (
    <div className={`ec-root ${dark ? "dark" : ""}`}>
      <Styles />
      <div className="ec-ambient" aria-hidden="true"><span /><span /><span /></div>
      {view === "landing" ? (
        <Landing go={setView} dark={dark} setDark={setDark} />
      ) : (
        <div className="ec-stage">
          <div className="ec-topbar">
            <button className="ec-back" onClick={() => setView("landing")}><ArrowLeft size={16} /> Exit</button>
            <div className="ec-stage-title"><span className="ec-logo sm"><Leaf size={13} strokeWidth={2.6} /></span> {labels[view]}</div>
            <button className="ec-theme-btn" onClick={() => setDark(!dark)}>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
          </div>
          <div className="ec-stage-body">
            {view === "resident" && <ResidentDashboard shared={shared} dark={dark} />}
            {view === "collector" && <CollectorApp shared={shared} dark={dark} />}
            {view === "admin" && <AdminApp shared={shared} dark={dark} />}
            {view === "whatsapp" && <WhatsAppBot shared={shared} />}
          </div>
        </div>
      )}
      {view === "landing" && (
        <button className="ec-fab" onClick={() => setView("whatsapp")} aria-label="Chat to recycle on WhatsApp">
          <Bot size={22} strokeWidth={2.2} />
          <span className="ec-fab-label">Chat to recycle</span>
          <span className="ec-fab-ping" />
        </button>
      )}
    </div>
  );
}

/* ============================ STYLES ============================ */
function Styles() {
  return (
    <style>{`
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap');

.ec-root{
  --green:#22C55E; --green-d:#16A34A; --green-dd:#15803D; --blue:#0EA5E9; --amber:#F59E0B; --purple:#8B5CF6;
  --bg:#ECEAE4; --bg2:#e3e0d8; --surf:rgba(255,255,255,.62); --surf2:rgba(255,255,255,.42); --solid:#ffffff;
  --ink:#16170F; --ink2:#43453b; --mut:#6e7065;
  --bd:rgba(255,255,255,.72); --bd2:rgba(22,23,15,.12);
  --shadow:0 8px 30px rgba(40,42,30,.10); --shadow-lg:0 26px 64px rgba(40,42,30,.18);
  --blur:saturate(165%) blur(22px);
  --font-d:'Archivo','Sora',system-ui,sans-serif; --font-b:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;
  font-family:var(--font-b); color:var(--ink); background:var(--bg); min-height:100vh; position:relative;
  -webkit-font-smoothing:antialiased; line-height:1.45;
}
.ec-root.dark{
  --bg:#080c0a; --bg2:#0c1410; --surf:rgba(24,33,27,.55); --surf2:rgba(32,43,35,.42); --solid:#141d17;
  --ink:#EAF1EC; --ink2:#b8c6bd; --mut:#86968b;
  --bd:rgba(255,255,255,.13); --bd2:rgba(255,255,255,.07);
  --shadow:0 8px 30px rgba(0,0,0,.45); --shadow-lg:0 26px 64px rgba(0,0,0,.6);
}
.ec-root *{box-sizing:border-box; margin:0; padding:0;}
.ec-root button{font-family:inherit; cursor:pointer; border:none; background:none; color:inherit;}
.ec-root h1,.ec-root h2,.ec-root h3{font-family:var(--font-d); letter-spacing:-.02em;}
.ec-root::-webkit-scrollbar,.ec-scroll::-webkit-scrollbar,.ec-main::-webkit-scrollbar,.ec-wa-body::-webkit-scrollbar{width:9px;height:9px;}
.ec-root ::-webkit-scrollbar-thumb{background:var(--bd2);border-radius:8px;}

/* ambient backdrop (frosted behind glass) */
.ec-ambient{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;}
.ec-ambient span{position:absolute;border-radius:50%;filter:blur(72px);opacity:.55;animation:drift 28s ease-in-out infinite;}
.ec-ambient span:nth-child(1){width:48vw;height:48vw;left:-8vw;top:-8vw;background:radial-gradient(circle,#bfe6c8,transparent 70%);}
.ec-ambient span:nth-child(2){width:44vw;height:44vw;right:-10vw;top:6vh;background:radial-gradient(circle,#dccfbb,transparent 70%);animation-delay:-9s;}
.ec-ambient span:nth-child(3){width:40vw;height:40vw;left:20vw;bottom:-14vw;background:radial-gradient(circle,#c7e3ef,transparent 70%);animation-delay:-17s;}
.dark .ec-ambient span{opacity:.42;filter:blur(84px);}
.dark .ec-ambient span:nth-child(1){background:radial-gradient(circle,#16432a,transparent 70%);}
.dark .ec-ambient span:nth-child(2){background:radial-gradient(circle,#2c3522,transparent 70%);}
.dark .ec-ambient span:nth-child(3){background:radial-gradient(circle,#103642,transparent 70%);}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1);}33%{transform:translate(4vw,3vh) scale(1.08);}66%{transform:translate(-3vw,5vh) scale(.95);}}
.ec-ln,.ec-stage{position:relative;z-index:1;}

/* primitives */
.ec-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-weight:700;border-radius:14px;transition:transform .15s,box-shadow .2s,background .2s;white-space:nowrap;}
.ec-btn:active{transform:scale(.96);}
.ec-btn-md{padding:12px 18px;font-size:14px;}
.ec-btn-sm{padding:8px 14px;font-size:13px;border-radius:11px;}
.ec-btn-full{width:100%;}
.ec-btn-primary{background:var(--green);color:#04150b;box-shadow:0 6px 18px rgba(34,197,94,.3);}
.ec-btn-primary:hover{background:var(--green-d);}
.ec-btn-primary:disabled{opacity:.45;box-shadow:none;cursor:not-allowed;}
.ec-btn-ghost{background:var(--surf2);color:var(--ink);border:1px solid var(--bd);}
.ec-card{background:var(--surf);border:1px solid var(--bd);border-radius:22px;box-shadow:var(--shadow);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);}
.ec-card-hover{transition:transform .18s,box-shadow .2s;}
.ec-card-hover:hover{transform:translateY(-2px);box-shadow:var(--shadow-lg);}
.ec-badge{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;display:inline-flex;align-items:center;letter-spacing:.01em;}
.ec-badge-green{background:rgba(34,197,94,.14);color:var(--green-dd);} .dark .ec-badge-green{color:#5ee08a;}
.ec-badge-blue{background:rgba(14,165,233,.14);color:#0284c7;} .dark .ec-badge-blue{color:#5ec8f5;}
.ec-badge-amber{background:rgba(245,158,11,.16);color:#b45309;} .dark .ec-badge-amber{color:#f5b94a;}
.g{color:var(--green-d);} .dark .g{color:#5ee08a;} .b{color:var(--blue);}
.ec-fade{animation:fadeUp .4s ease both;}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}

/* brand */
.ec-brand{font-family:var(--font-d);font-weight:800;font-size:20px;display:flex;align-items:center;gap:9px;letter-spacing:-.02em;}
.ec-brand i{color:var(--green);font-style:normal;}
.ec-brand.sm{font-size:17px;}
.ec-logo{width:32px;height:32px;border-radius:10px;background:var(--green);color:#04150b;display:grid;place-items:center;box-shadow:0 4px 12px rgba(34,197,94,.35);}
.ec-logo.sm{width:24px;height:24px;border-radius:8px;}
.ec-theme-btn{width:38px;height:38px;border-radius:12px;background:var(--surf);border:1px solid var(--bd);display:grid;place-items:center;color:var(--ink);transition:.2s;}
.ec-theme-btn:hover{border-color:var(--green);}

/* ============ LANDING (glassmorphism) ============ */
.ec-gl{padding:14px;}
.ec-gl-frame{position:relative;display:flex;flex-direction:column;min-height:calc(100vh - 28px);border-radius:30px;border:1px solid var(--bd);background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.10));-webkit-backdrop-filter:blur(8px) saturate(140%);backdrop-filter:blur(8px) saturate(140%);overflow:hidden;box-shadow:var(--shadow-lg);}
.dark .ec-gl-frame{background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015));}

.ec-gl-top{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:clamp(16px,2.2vw,26px) clamp(18px,3vw,40px);position:relative;z-index:4;}
.ec-gl-brand{display:flex;align-items:center;gap:9px;font-family:var(--font-d);font-weight:800;font-size:16px;letter-spacing:-.02em;}
.ec-gl-brand b i{font-style:normal;color:var(--green);}
.ec-gl-nav{display:flex;align-items:center;gap:13px;background:var(--surf);border:1px solid var(--bd);border-radius:999px;padding:6px 8px;-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--shadow);}
.ec-gl-pillbtn{display:inline-flex;align-items:center;gap:6px;background:var(--solid);border:1px solid var(--bd2);border-radius:999px;padding:7px 15px;font-weight:700;font-size:13px;color:var(--ink);transition:.18s;}
.ec-gl-pillbtn:hover{transform:translateY(-1px);}
.ec-gl-dot{width:4px;height:4px;border-radius:50%;background:var(--mut);}
.ec-gl-pilllink{font-size:13px;font-weight:600;color:var(--ink2);padding:0 10px 0 4px;transition:.18s;}
.ec-gl-pilllink:hover{color:var(--ink);}
.ec-gl-right{display:flex;align-items:center;gap:10px;}
.ec-gl-theme{width:40px;height:40px;border-radius:999px;background:var(--surf);border:1px solid var(--bd);display:grid;place-items:center;color:var(--ink);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--shadow);transition:.18s;}
.ec-gl-theme:hover{transform:translateY(-1px);}
.ec-gl-cta{display:inline-flex;align-items:center;gap:9px;background:#16170f;color:#fff;border-radius:999px;padding:8px 17px 8px 8px;font-weight:700;font-size:13.5px;box-shadow:var(--shadow);transition:.18s;}
.dark .ec-gl-cta{background:#04150b;border:1px solid var(--bd);}
.ec-gl-cta:hover{transform:translateY(-1px);}
.ec-gl-cta-dot{width:28px;height:28px;border-radius:50%;background:var(--green);color:#04150b;display:grid;place-items:center;}

.ec-gl-hero{text-align:center;padding:clamp(10px,2.4vw,26px) 20px 0;position:relative;z-index:3;}
.ec-gl-eyebrow{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--green-dd);background:rgba(34,197,94,.12);padding:6px 13px;border-radius:999px;margin-bottom:clamp(8px,1.6vw,16px);}
.dark .ec-gl-eyebrow{color:#5ee08a;}
.ec-gl-word{font-family:var(--font-d);font-weight:900;font-size:clamp(46px,10.5vw,124px);line-height:.9;letter-spacing:-.05em;color:var(--ink);animation:rise .8s cubic-bezier(.2,.7,.2,1) both;}
.ec-gl-word span{color:var(--green);}
.ec-gl-sub{max-width:560px;margin:clamp(12px,2vw,20px) auto 0;color:var(--ink2);font-size:clamp(13px,1.05vw,15.5px);line-height:1.55;font-weight:500;}
@keyframes rise{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:none;}}

.ec-gl-stage{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;min-height:330px;}
.ec-gl-stone{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(620px,88vw);height:auto;z-index:1;opacity:.92;pointer-events:none;}
.ec-gl-cards{position:relative;z-index:2;display:flex;justify-content:center;align-items:flex-end;padding:0 16px clamp(22px,4vw,46px);}
.ec-gl-card{position:relative;width:clamp(168px,20vw,248px);height:clamp(278px,31vw,356px);margin:0 -20px;border-radius:24px;border:1px solid var(--bd);background:var(--surf);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--shadow-lg);display:flex;flex-direction:column;align-items:center;padding:22px 18px;cursor:pointer;transition:transform .32s cubic-bezier(.2,.7,.2,1),box-shadow .32s,background .32s;}
.ec-gl-card:nth-child(1){transform:translateY(26px) rotate(-3.5deg);z-index:1;}
.ec-gl-card:nth-child(3){transform:translateY(26px) rotate(3.5deg);z-index:1;}
.ec-gl-card:nth-child(2){z-index:2;}
.ec-gl-card.up{transform:translateY(-8px) rotate(0deg) scale(1.05);z-index:6;background:var(--surf2);box-shadow:0 32px 72px rgba(40,42,30,.28);}
.dark .ec-gl-card.up{box-shadow:0 32px 72px rgba(0,0,0,.6);}
.ec-gl-tag{font-size:11px;font-weight:700;letter-spacing:.02em;color:var(--ink2);background:var(--solid);border:1px solid var(--bd2);padding:6px 14px;border-radius:999px;}
.ec-gl-card-ic{margin:auto 0;color:var(--ink);transition:color .3s,transform .3s;}
.ec-gl-card.up .ec-gl-card-ic{color:var(--cc);transform:scale(1.08);}
.ec-gl-card-title{font-family:var(--font-d);font-weight:800;font-size:clamp(12.5px,1.25vw,16px);letter-spacing:-.01em;text-align:center;color:var(--ink);line-height:1.18;}
.ec-gl-card-go{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--cc);margin-top:11px;opacity:0;transform:translateY(6px);transition:.25s;}
.ec-gl-card.up .ec-gl-card-go{opacity:1;transform:none;}

.ec-gl-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:clamp(12px,2vw,20px) clamp(18px,3vw,40px);font-size:11.5px;color:var(--mut);position:relative;z-index:3;border-top:1px solid var(--bd2);}
.ec-dot-live{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--green);margin-right:7px;vertical-align:middle;animation:pulse 1.6s infinite;}
.ec-gl-foot-tech{opacity:.85;}

@media(max-width:820px){
  .ec-gl-nav{display:none;}
  .ec-gl-cards{flex-wrap:wrap;gap:14px;padding-bottom:30px;}
  .ec-gl-card{margin:0;width:clamp(150px,43vw,220px);height:clamp(230px,54vw,300px);transform:none;}
  .ec-gl-card:nth-child(1),.ec-gl-card:nth-child(3){transform:none;}
  .ec-gl-card.up{transform:translateY(-4px) scale(1.03);}
  .ec-gl-card-go{opacity:1;transform:none;}
}
@media(max-width:520px){.ec-gl-cta span:not(.ec-gl-cta-dot){display:none;}.ec-gl-cta{padding:8px;}}

/* floating chat bubble */
.ec-fab{position:fixed;right:20px;bottom:20px;z-index:40;display:inline-flex;align-items:center;gap:10px;background:var(--green);color:#04150b;border-radius:999px;padding:13px 19px 13px 15px;font-weight:800;font-size:14px;box-shadow:0 14px 34px rgba(34,197,94,.45);transition:transform .2s;}
.ec-fab:hover{transform:translateY(-2px) scale(1.02);}
.ec-fab-ping{position:absolute;inset:0;border-radius:999px;border:2px solid var(--green);animation:fabping 2s ease-out infinite;pointer-events:none;}
@keyframes fabping{0%{transform:scale(1);opacity:.6;}100%{transform:scale(1.3);opacity:0;}}
@media(max-width:520px){.ec-fab-label{display:none;}.ec-fab{padding:14px;}}

/* ============ RESIDENT DASHBOARD ============ */
.ec-ro{display:flex;flex-direction:column;gap:18px;}
.ec-ro-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;}
.ec-ro-head .ec-hello{font-size:13px;color:var(--mut);font-weight:600;}
.ec-ro-head h2{font-size:26px;font-weight:800;margin:2px 0 4px;}
.ec-ro-head .ec-zone{font-size:12.5px;color:var(--mut);display:inline-flex;align-items:center;gap:5px;}
.ec-ro-head-r{display:flex;align-items:center;gap:10px;}
.ec-ro-grid{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:14px;}
.ec-ro-points{margin:0;}
.ec-ro-stat{padding:16px;display:flex;flex-direction:column;gap:2px;justify-content:center;}
.ec-ro-stat-ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;margin-bottom:7px;}
.ec-ro-stat-ic.g{background:rgba(34,197,94,.15);color:var(--green-d);}
.ec-ro-stat-ic.b{background:rgba(14,165,233,.15);color:#0284c7;}
.ec-ro-stat-ic.am{background:rgba(245,158,11,.18);color:#b45309;}
.ec-ro-stat b{font-family:var(--font-d);font-size:22px;font-weight:800;}
.ec-ro-stat span{font-size:12px;color:var(--mut);}
.ec-ro-cols{display:grid;grid-template-columns:1fr 1.05fr;gap:18px;align-items:start;}
.ec-ro-col{display:flex;flex-direction:column;gap:6px;}
.ec-ro-recent{padding:18px 20px;}
.ec-active-go{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:700;color:var(--green-d);}
.dark .ec-active-go{color:#5ee08a;}
.ec-link.sm{font-size:12.5px;}
@media(max-width:980px){.ec-ro-grid{grid-template-columns:1fr 1fr;}.ec-ro-cols{grid-template-columns:1fr;}}
@media(max-width:560px){.ec-ro-grid{grid-template-columns:1fr;}}

.ec-dash-narrow{max-width:440px;margin:0 auto;}
.ec-phone-canvas{position:relative;height:660px;border-radius:26px;overflow:hidden;border:1px solid var(--bd);background:var(--surf);box-shadow:var(--shadow-lg);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);}
.ec-dash-mid{max-width:860px;margin:0 auto;position:relative;}
.ec-dash-mid .ec-scroll{height:auto;overflow:visible;padding:0;}

/* full-width dashboard pages (track / rewards / impact) */
.ec-stack{display:flex;flex-direction:column;gap:18px;}
.ec-dash-h{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;}
.ec-dash-h h2{font-size:26px;font-weight:800;letter-spacing:-.02em;}
.ec-dash-h p{font-size:13.5px;color:var(--mut);margin-top:4px;max-width:520px;line-height:1.5;}
.ec-empty-lg{min-height:440px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;color:var(--mut);}
.ec-empty-lg h3{font-size:19px;color:var(--ink);font-weight:800;}
.ec-empty-lg p{font-size:13.5px;max-width:320px;line-height:1.5;margin-bottom:4px;}

.ec-track-lg{display:grid;grid-template-columns:1.5fr 1fr;gap:18px;align-items:stretch;}
.ec-track-map-lg{padding:0;overflow:hidden;position:relative;min-height:480px;}
.ec-track-map-lg .ec-map-svg{position:absolute;inset:0;width:100%;height:100%;}
.ec-track-side{display:flex;flex-direction:column;}
.ec-track-side .ec-track-h{display:flex;align-items:center;gap:11px;margin-bottom:18px;}
.ec-track-side .ec-track-h b{font-size:14px;display:block;}
.ec-track-side .ec-track-h span{font-size:12px;color:var(--mut);}
.ec-track-meta{margin-top:18px;display:flex;flex-direction:column;gap:10px;border-top:1px solid var(--bd);padding-top:15px;}
.ec-track-meta div{display:flex;align-items:center;gap:9px;font-size:13px;color:var(--ink2);font-weight:500;}
.ec-track-meta svg{color:var(--mut);flex-shrink:0;}
@media(max-width:920px){.ec-track-lg{grid-template-columns:1fr;}.ec-track-map-lg{min-height:360px;}}

.ec-rew-bal-lg{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,var(--green-dd),var(--green));color:#fff;border-radius:16px;padding:12px 18px;box-shadow:0 10px 26px rgba(34,197,94,.3);}
.ec-rew-bal-lg b{font-family:var(--font-d);font-size:22px;font-weight:800;display:block;line-height:1.1;}
.ec-rew-bal-lg span{font-size:12px;opacity:.92;}
.ec-rew-grid-lg{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
.ec-rew-lg{padding:22px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;}
.ec-rew-ic-lg{width:50px;height:50px;border-radius:15px;display:grid;place-items:center;color:var(--rt);background:color-mix(in srgb,var(--rt) 16%,transparent);margin-bottom:12px;}
.ec-rew-lg b{font-family:var(--font-d);font-size:17px;font-weight:700;}
.ec-rew-lg i{font-size:12.5px;color:var(--mut);font-style:normal;margin-bottom:18px;}
.ec-rew-btn-lg{margin-top:auto;width:100%;padding:12px;border-radius:13px;background:var(--green);color:#04150b;font-weight:700;font-size:13.5px;transition:.18s;}
.ec-rew-btn-lg:hover{background:var(--green-d);}
.ec-rew-btn-lg.off{background:var(--surf2);color:var(--mut);border:1px solid var(--bd);cursor:not-allowed;}
.ec-toast-lg{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:50;background:#16170f;color:#fff;padding:14px 22px;border-radius:14px;font-weight:700;font-size:13.5px;display:flex;align-items:center;gap:9px;box-shadow:var(--shadow-lg);animation:fadeUp .3s;}
.ec-toast-lg svg{color:var(--green);}
@media(max-width:920px){.ec-rew-grid-lg{grid-template-columns:1fr 1fr;}}
@media(max-width:600px){.ec-rew-grid-lg{grid-template-columns:1fr;}}

/* ============ STAGE / TOPBAR ============ */
.ec-topbar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;padding:11px 16px;background:var(--surf);border-bottom:1px solid var(--bd);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);}
.ec-back{display:inline-flex;align-items:center;gap:5px;font-weight:700;font-size:13.5px;color:var(--mut);padding:6px 10px;border-radius:10px;}
.ec-back:hover{color:var(--ink);background:var(--surf2);}
.ec-stage-title{display:inline-flex;align-items:center;gap:8px;font-family:var(--font-d);font-weight:700;font-size:14.5px;}
.ec-stage-body{min-height:calc(100vh - 49px);}

/* ============ PHONE SHELL ============ */
.ec-phone-wrap{display:flex;justify-content:center;padding:26px 16px;background:radial-gradient(circle at 50% 0%,var(--bg2),var(--bg));min-height:calc(100vh - 49px);}
.ec-phone{width:390px;max-width:100%;height:780px;background:var(--surf);border-radius:42px;border:1px solid var(--bd);box-shadow:var(--shadow-lg);padding:11px;position:relative;-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);}
.ec-notch{position:absolute;top:11px;left:50%;transform:translateX(-50%);width:120px;height:24px;background:var(--bg2);border-radius:0 0 16px 16px;z-index:5;}
.dark .ec-notch{background:#000;}
.ec-phone-screen{width:100%;height:100%;border-radius:32px;overflow:hidden;background:var(--bg);position:relative;}
@media(max-width:430px){.ec-phone{height:88vh;border-radius:30px;}.ec-phone-wrap{padding:10px 6px;}}

/* ============ RESIDENT APP ============ */
.ec-app{display:flex;flex-direction:column;height:100%;}
.ec-app-body{flex:1;overflow:hidden;position:relative;}
.ec-scroll{height:100%;overflow-y:auto;padding:30px 18px 18px;}
.ec-tabbar{display:flex;background:var(--surf);border-top:1px solid var(--bd);padding:8px 6px 10px;}
.ec-tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10.5px;font-weight:600;color:var(--mut);padding:5px 0;border-radius:12px;transition:.18s;}
.ec-tab.on{color:var(--green-d);}
.dark .ec-tab.on{color:#5ee08a;}
.ec-tab.on span{font-weight:700;}

.ec-home-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px;}
.ec-hello{font-size:13px;color:var(--mut);font-weight:600;}
.ec-home-top h2{font-size:22px;font-weight:800;margin:2px 0 4px;}
.ec-zone{font-size:12px;color:var(--mut);display:inline-flex;align-items:center;gap:4px;}
.ec-bell{position:relative;width:40px;height:40px;border-radius:13px;background:var(--surf2);border:1px solid var(--bd);display:grid;place-items:center;}
.ec-bell i{position:absolute;top:9px;right:10px;width:7px;height:7px;background:var(--amber);border-radius:50%;}

.ec-points-card{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--green-dd),var(--green));border-radius:22px;padding:20px;color:#fff;margin-bottom:16px;box-shadow:0 12px 30px rgba(34,197,94,.32);}
.ec-points-glow{position:absolute;top:-40px;right:-30px;width:150px;height:150px;background:rgba(255,255,255,.18);border-radius:50%;}
.ec-points-head{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;opacity:.92;}
.ec-points-num{font-family:var(--font-d);font-size:40px;font-weight:800;line-height:1.1;margin:4px 0 6px;}
.ec-points-row{display:flex;justify-content:space-between;align-items:center;font-size:13px;}
.ec-points-cta{display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.22);padding:7px 14px;border-radius:999px;font-weight:700;font-size:12.5px;backdrop-filter:blur(4px);}

.ec-quick{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:18px;}
.ec-quick-b{display:flex;flex-direction:column;align-items:center;gap:7px;padding:14px 6px;background:var(--surf);border:1px solid var(--bd);border-radius:18px;font-size:11.5px;font-weight:700;box-shadow:var(--shadow);transition:transform .15s;color:var(--qc);}
.ec-quick-b span{color:var(--ink);}
.ec-quick-b:active{transform:scale(.95);}

.ec-active{display:flex;align-items:center;justify-content:space-between;padding:13px 14px;margin-bottom:18px;}
.ec-active-l{display:flex;align-items:center;gap:11px;}
.ec-active b{font-size:13.5px;display:block;}
.ec-active span{font-size:11.5px;color:var(--mut);}
.ec-wtag{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;font-size:21px;background:color-mix(in srgb,var(--wt) 16%,transparent);flex-shrink:0;}
.ec-wtag.sm{width:36px;height:36px;font-size:17px;border-radius:11px;}

.ec-sec-h{display:flex;justify-content:space-between;align-items:center;margin:6px 2px 11px;}
.ec-sec-h h3{font-size:15px;font-weight:700;}
.ec-challenge{padding:15px;margin-bottom:16px;}
.ec-chal-top{display:flex;align-items:center;gap:7px;font-weight:700;font-size:13.5px;margin-bottom:11px;}
.ec-chal-top .ec-badge{margin-left:auto;}
.ec-chal-bar{height:9px;border-radius:999px;background:var(--bg2);overflow:hidden;margin-bottom:8px;}
.ec-chal-bar div{height:100%;background:linear-gradient(90deg,var(--green),var(--blue));border-radius:999px;transition:width 1s;}
.ec-chal-sub{font-size:11.5px;color:var(--mut);}

.ec-hist{display:flex;align-items:center;gap:11px;padding:11px 13px;margin-bottom:9px;}
.ec-hist-mid{flex:1;}
.ec-hist-mid b{font-size:13px;display:block;}
.ec-hist-mid span{font-size:11px;color:var(--mut);}
.ec-hist-pts{font-weight:800;color:var(--green-d);font-size:14px;}
.dark .ec-hist-pts{color:#5ee08a;}
.ec-empty{text-align:center;font-size:12.5px;color:var(--mut);padding:18px;background:var(--surf2);border-radius:16px;border:1px dashed var(--bd2);}
.ec-empty.big{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:var(--mut);border:none;background:none;}

/* scanner */
.ec-screen-h{margin-bottom:18px;}
.ec-screen-h h2{font-size:22px;font-weight:800;}
.ec-screen-h p{font-size:13px;color:var(--mut);margin-top:5px;line-height:1.5;}
.ec-camera{position:relative;width:100%;aspect-ratio:1.15;border-radius:26px;background:linear-gradient(160deg,#0c2417,#13201a);display:grid;place-items:center;margin-bottom:13px;overflow:hidden;}
.ec-camera-inner{display:flex;flex-direction:column;align-items:center;gap:11px;color:#7fe0a0;font-weight:700;font-size:14px;}
.ec-corner{position:absolute;width:26px;height:26px;border:3px solid var(--green);}
.ec-corner.tl{top:16px;left:16px;border-right:none;border-bottom:none;border-radius:8px 0 0 0;}
.ec-corner.tr{top:16px;right:16px;border-left:none;border-bottom:none;border-radius:0 8px 0 0;}
.ec-corner.bl{bottom:16px;left:16px;border-right:none;border-top:none;border-radius:0 0 0 8px;}
.ec-corner.br{bottom:16px;right:16px;border-left:none;border-top:none;border-radius:0 0 8px 0;}
.ec-upload{width:100%;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:14px;background:var(--surf2);border:1px solid var(--bd);font-weight:700;font-size:13px;color:var(--ink);margin-bottom:16px;}
.ec-or{text-align:center;font-size:11.5px;color:var(--mut);font-weight:600;margin-bottom:13px;position:relative;}
.ec-samples{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;}
.ec-sample{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 6px;background:var(--surf);border:1px solid var(--bd);border-radius:16px;transition:transform .15s,border-color .2s;}
.ec-sample:hover{border-color:var(--wt);transform:translateY(-2px);}
.ec-sample span{font-size:26px;}
.ec-sample b{font-size:11px;font-weight:600;color:var(--ink2);}

.ec-scan-analyze{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;gap:24px;}
.ec-scan-frame{position:relative;width:200px;height:200px;border-radius:28px;background:linear-gradient(160deg,#0c2417,#13201a);display:grid;place-items:center;overflow:hidden;}
.ec-scan-emoji{font-size:78px;filter:drop-shadow(0 4px 12px rgba(0,0,0,.4));}
.ec-scan-beam{position:absolute;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,var(--green),transparent);box-shadow:0 0 18px 3px rgba(34,197,94,.7);animation:beam 1.6s ease-in-out infinite;}
@keyframes beam{0%,100%{top:14%;}50%{top:86%;}}
.ec-scan-stat{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14.5px;}
.ec-spin{animation:spin 1.4s linear infinite;color:var(--green);}
@keyframes spin{to{transform:rotate(360deg);}}
.ec-scan-steps{display:flex;flex-direction:column;gap:9px;width:100%;max-width:240px;}
.ec-scan-steps span{font-size:13px;color:var(--mut);padding-left:4px;}
.ec-scan-steps .done{color:var(--green-d);font-weight:600;}
.dark .ec-scan-steps .done{color:#5ee08a;}

.ec-scan-hero{position:relative;height:150px;border-radius:24px;display:grid;place-items:center;background:color-mix(in srgb,var(--wt) 14%,var(--surf));margin-bottom:14px;}
.ec-scan-big{font-size:74px;}
.ec-conf-pill{position:absolute;top:12px;right:12px;display:inline-flex;align-items:center;gap:5px;background:var(--surf);padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:700;box-shadow:var(--shadow);color:var(--green-d);}
.dark .ec-conf-pill{color:#5ee08a;}
.ec-scan-title{font-size:20px;font-weight:800;margin-bottom:2px;}
.ec-scan-items{font-size:13px;color:var(--mut);display:block;margin-bottom:16px;}
.ec-result-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin-bottom:18px;}
.ec-result-grid div{background:var(--surf);border:1px solid var(--bd);border-radius:16px;padding:13px 14px;}
.ec-result-grid span{font-size:11.5px;color:var(--mut);display:block;margin-bottom:3px;}
.ec-result-grid b{font-size:18px;font-weight:800;font-family:var(--font-d);}
.ec-slot-h{font-size:13.5px;font-weight:700;margin-bottom:10px;}
.ec-slots{display:flex;flex-direction:column;gap:9px;margin-bottom:20px;}
.ec-chip{padding:12px 14px;border-radius:14px;background:var(--surf);border:1.5px solid var(--bd);font-weight:600;font-size:13px;text-align:left;transition:.18s;}
.ec-chip.on{border-color:var(--green);background:rgba(34,197,94,.08);color:var(--green-dd);}
.dark .ec-chip.on{color:#5ee08a;}
.ec-stick{display:flex;flex-direction:column;gap:10px;align-items:center;}
.ec-link{font-size:13px;font-weight:600;color:var(--mut);}
.ec-link:hover{color:var(--green-d);}

.ec-booked{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;gap:6px;}
.ec-booked-ic{width:84px;height:84px;border-radius:50%;background:rgba(34,197,94,.14);display:grid;place-items:center;color:var(--green);margin-bottom:10px;animation:pop .5s cubic-bezier(.2,1.4,.4,1) both;}
@keyframes pop{from{transform:scale(.3);opacity:0;}to{transform:scale(1);opacity:1;}}
.ec-booked h2{font-size:24px;font-weight:800;}
.ec-booked p{font-size:13.5px;color:var(--mut);max-width:260px;line-height:1.5;margin-bottom:8px;}
.ec-pid{font-family:var(--font-d);font-weight:800;font-size:18px;letter-spacing:.04em;background:var(--surf2);border:1px dashed var(--bd2);padding:11px 20px;border-radius:14px;margin-bottom:12px;}
.ec-booked-meta{display:flex;gap:18px;font-size:12.5px;color:var(--mut);margin-bottom:22px;}
.ec-booked-meta span{display:inline-flex;align-items:center;gap:5px;}
.ec-booked .ec-btn{max-width:280px;}

/* track */
.ec-track{height:100%;display:flex;flex-direction:column;}
.ec-map{position:relative;height:46%;background:var(--bg2);}
.ec-map-svg{width:100%;height:100%;}
.ec-map-card{position:absolute;left:14px;right:14px;bottom:14px;background:var(--surf);border:1px solid var(--bd);border-radius:18px;padding:12px 14px;box-shadow:var(--shadow-lg);}
.ec-map-driver{display:flex;align-items:center;gap:11px;}
.ec-driver-av{width:42px;height:42px;border-radius:50%;background:var(--bg2);display:grid;place-items:center;font-size:22px;}
.ec-map-driver b{font-size:13.5px;display:block;}
.ec-map-driver span{font-size:11.5px;color:var(--mut);}
.ec-call{margin-left:auto;width:38px;height:38px;border-radius:50%;background:var(--green);color:#04150b;display:grid;place-items:center;}
.ec-eta{position:absolute;top:14px;left:14px;background:var(--surf);padding:7px 13px;border-radius:999px;font-weight:700;font-size:12.5px;box-shadow:var(--shadow);}
.ec-track-body{flex:1;overflow-y:auto;padding:16px 18px;}
.ec-track-h{display:flex;align-items:center;gap:11px;margin-bottom:18px;}
.ec-track-h b{font-size:13.5px;display:block;}
.ec-track-h span{font-size:11.5px;color:var(--mut);}
.ec-track-h .ec-badge{margin-left:auto;}
.ec-timeline{position:relative;padding-left:6px;}
.ec-tl-step{display:flex;gap:13px;padding-bottom:20px;position:relative;}
.ec-tl-step:not(:last-child)::before{content:"";position:absolute;left:13px;top:28px;bottom:0;width:2px;background:var(--bd2);}
.ec-tl-step.done:not(:last-child)::before{background:var(--green);}
.ec-tl-dot{width:28px;height:28px;border-radius:50%;background:var(--bg2);border:2px solid var(--bd2);display:grid;place-items:center;font-size:11px;font-weight:700;color:var(--mut);flex-shrink:0;z-index:1;}
.ec-tl-step.done .ec-tl-dot{background:var(--green);border-color:var(--green);color:#04150b;}
.ec-tl-step.now .ec-tl-dot{animation:pulse 1.5s infinite;}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(34,197,94,.5);}50%{box-shadow:0 0 0 7px rgba(34,197,94,0);}}
.ec-tl-step b{font-size:13.5px;font-weight:700;}
.ec-tl-step i{font-size:11.5px;color:var(--mut);font-style:normal;display:block;margin-top:1px;}
.ec-tl-step:not(.done) b{color:var(--mut);}

/* map svg animation */
.ec-route{animation:dash 1.2s linear infinite;}
@keyframes dash{to{stroke-dashoffset:-22;}}
.ec-truck-marker{transform:translate(40px,270px);}
.ec-truck-marker.move{animation:drive 9s ease-in-out infinite alternate;offset-path:path('M 40 270 C 110 230 130 160 200 140 S 300 90 320 50');}
@keyframes drive{from{offset-distance:0%;}to{offset-distance:100%;}}
.ec-truck-marker.move{transform:none;}
.ec-pulse{animation:mpulse 1.8s ease-out infinite;}
@keyframes mpulse{0%{r:13;opacity:.4;}100%{r:30;opacity:0;}}
.ec-home-pin{animation:bob 2s ease-in-out infinite;}
@keyframes bob{0%,100%{transform:translateY(0);}50%{transform:translateY(-3px);}}

/* rewards */
.ec-rew-bal{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,var(--green-dd),var(--green));color:#fff;border-radius:18px;padding:16px 18px;margin-bottom:18px;box-shadow:0 10px 26px rgba(34,197,94,.3);}
.ec-rew-bal b{font-family:var(--font-d);font-size:24px;font-weight:800;display:block;line-height:1.1;}
.ec-rew-bal span{font-size:12px;opacity:.9;}
.ec-rew-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
.ec-rew{padding:15px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;}
.ec-rew-ic{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:var(--rt);background:color-mix(in srgb,var(--rt) 14%,transparent);margin-bottom:6px;}
.ec-rew b{font-size:13.5px;font-weight:700;}
.ec-rew i{font-size:11px;color:var(--mut);font-style:normal;margin-bottom:8px;}
.ec-rew-btn{margin-top:auto;width:100%;padding:9px;border-radius:12px;background:var(--green);color:#04150b;font-weight:700;font-size:12.5px;transition:.18s;}
.ec-rew-btn.off{background:var(--surf2);color:var(--mut);border:1px solid var(--bd);}
.ec-toast{position:absolute;bottom:18px;left:18px;right:18px;background:var(--ink);color:var(--surf);padding:13px 16px;border-radius:14px;font-weight:700;font-size:13px;display:flex;align-items:center;gap:8px;box-shadow:var(--shadow-lg);animation:fadeUp .3s;}

/* impact */
.ec-impact-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;}
.ec-imp{padding:15px;}
.ec-imp b{font-family:var(--font-d);font-size:22px;font-weight:800;display:block;margin:8px 0 2px;}
.ec-imp span{font-size:11.5px;color:var(--mut);}
.ec-chart-card{padding:15px;}
.ec-chart-h{font-size:13.5px;font-weight:700;margin-bottom:12px;}

/* ============ DESKTOP SHELL ============ */
.ec-desk{display:flex;min-height:calc(100vh - 49px);background:transparent;}
.ec-side{width:250px;flex-shrink:0;background:var(--surf);border-right:1px solid var(--bd);padding:20px 16px;display:flex;flex-direction:column;gap:18px;-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);position:relative;z-index:2;}
.ec-side-user{display:flex;align-items:center;gap:11px;padding:12px;background:var(--surf2);border-radius:15px;}
.ec-side-av{width:42px;height:42px;border-radius:12px;background:var(--bg2);display:grid;place-items:center;font-size:21px;}
.ec-side-user b{font-size:13.5px;display:block;}
.ec-side-user span{font-size:11px;color:var(--mut);}
.ec-side-nav{display:flex;flex-direction:column;gap:4px;}
.ec-side-link{display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:13px;font-weight:600;font-size:13.5px;color:var(--mut);transition:.16s;text-align:left;}
.ec-side-link:hover{background:var(--surf2);color:var(--ink);}
.ec-side-link.on{background:rgba(34,197,94,.12);color:var(--green-dd);font-weight:700;}
.dark .ec-side-link.on{color:#5ee08a;}
.ec-side-role{margin-top:auto;display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--mut);font-weight:600;padding:8px;}
.ec-side-role span{width:8px;height:8px;border-radius:50%;}
.ec-main{flex:1;overflow-y:auto;max-height:calc(100vh - 49px);}
.ec-main-inner{padding:26px 28px;max-width:1120px;margin:0 auto;display:flex;flex-direction:column;gap:18px;}
@media(max-width:780px){.ec-side{width:64px;padding:16px 8px;}.ec-side .ec-brand span:not(.ec-logo),.ec-side .ec-brand i,.ec-side-user div,.ec-side-link span,.ec-side-role span~*,.ec-side-link{font-size:0;}.ec-side-link{justify-content:center;}.ec-brand.sm,.ec-side-user{justify-content:center;}.ec-side-user div,.ec-side-role{display:none;}.ec-main-inner{padding:16px;}}

.ec-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;}
.ec-kpi{padding:16px;display:flex;flex-direction:column;gap:4px;}
.ec-kpi-ic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:var(--kt);background:color-mix(in srgb,var(--kt) 14%,transparent);margin-bottom:6px;}
.ec-kpi-v{font-family:var(--font-d);font-size:25px;font-weight:800;line-height:1.1;}
.ec-kpi-l{font-size:12px;color:var(--mut);display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.ec-kpi-l em{display:inline-flex;align-items:center;gap:3px;color:var(--green-d);font-style:normal;font-weight:700;font-size:11px;}
.dark .ec-kpi-l em{color:#5ee08a;}
@media(max-width:680px){.ec-kpis{grid-template-columns:1fr 1fr;}}

.ec-panel{padding:18px 20px;}
.ec-panel-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;gap:10px;flex-wrap:wrap;}
.ec-panel-h h3{font-size:16px;font-weight:700;}
.ec-grid2{display:grid;grid-template-columns:1.3fr 1fr;gap:18px;}
@media(max-width:880px){.ec-grid2{grid-template-columns:1fr;}}

.ec-job{display:flex;align-items:center;gap:13px;padding:13px;border:1px solid var(--bd);border-radius:16px;margin-bottom:10px;}
.ec-job.stacked{flex-direction:column;align-items:stretch;}
.ec-job-row{display:flex;align-items:center;gap:13px;}
.ec-job-mid{flex:1;}
.ec-job-mid b{font-size:13.5px;display:block;}
.ec-job-mid span{font-size:11.5px;color:var(--mut);display:flex;align-items:center;gap:4px;}
.ec-job-meta{margin-top:2px;}
.ec-proof{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px;border-radius:13px;background:var(--surf2);border:1.5px dashed var(--bd2);font-weight:700;font-size:12.5px;color:var(--ink2);transition:.18s;}
.ec-proof.got{border-style:solid;border-color:var(--green);color:var(--green-d);background:rgba(34,197,94,.08);}
.dark .ec-proof.got{color:#5ee08a;}

.ec-route-panel .ec-route-map{height:240px;border-radius:16px;overflow:hidden;margin-bottom:14px;border:1px solid var(--bd);}
.ec-route-list{display:flex;flex-direction:column;gap:8px;}
.ec-route-stop{display:flex;align-items:center;gap:12px;padding:11px 13px;background:var(--surf2);border-radius:13px;}
.ec-stop-n{width:26px;height:26px;border-radius:50%;background:var(--green);color:#04150b;font-weight:800;font-size:12px;display:grid;place-items:center;flex-shrink:0;}
.ec-route-stop b{font-size:13px;display:block;}
.ec-route-stop span{font-size:11px;color:var(--mut);}
.ec-route-stop svg{margin-left:auto;color:var(--blue);}

.ec-table{width:100%;border-collapse:collapse;font-size:13px;}
.ec-table th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);font-weight:700;padding:9px 10px;border-bottom:1px solid var(--bd);}
.ec-table td{padding:11px 10px;border-bottom:1px solid var(--bd);}
.ec-table tr:last-child td{border-bottom:none;}
.ec-table td:first-child{display:flex;align-items:center;gap:9px;font-weight:600;}
.ec-av{width:28px;height:28px;border-radius:50%;background:var(--green);color:#04150b;font-weight:800;font-size:12px;display:grid;place-items:center;}
.ec-av.big{background:var(--bg2);font-size:16px;}
.ec-search{display:flex;align-items:center;gap:7px;background:var(--surf2);border:1px solid var(--bd);border-radius:12px;padding:8px 12px;color:var(--mut);}
.ec-search input{border:none;background:none;outline:none;font-size:13px;color:var(--ink);width:140px;}
.ec-legend{display:flex;flex-wrap:wrap;gap:8px 14px;justify-content:center;margin-top:8px;}
.ec-legend span{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--mut);font-weight:600;}
.ec-legend i{width:9px;height:9px;border-radius:3px;}

/* ============ WHATSAPP ============ */
.ec-wa{display:flex;flex-direction:column;height:100%;background:var(--bg2);}
.dark .ec-wa{background:#0a120d;}
.ec-wa-head{display:flex;align-items:center;gap:11px;padding:30px 16px 12px;background:var(--green-dd);color:#fff;}
.ec-wa-av{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;}
.ec-wa-head b{font-size:14.5px;display:block;}
.ec-wa-head span{font-size:11.5px;opacity:.85;}
.ec-wa-body{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:9px;}
.ec-wa-day{align-self:center;font-size:11px;color:var(--mut);background:var(--surf);padding:4px 12px;border-radius:999px;margin-bottom:4px;}
.ec-bubble{max-width:82%;padding:9px 12px;border-radius:16px;font-size:13px;line-height:1.45;position:relative;box-shadow:0 1px 2px rgba(0,0,0,.08);animation:fadeUp .3s both;}
.ec-bubble.bot{align-self:flex-start;background:var(--surf);border-bottom-left-radius:5px;}
.ec-bubble.me{align-self:flex-end;background:#dcf8c6;color:#0b2a14;border-bottom-right-radius:5px;}
.dark .ec-bubble.me{background:#005c4b;color:#e8f0ea;}
.ec-bubble-t span{display:block;}
.ec-bubble-time{font-size:9.5px;color:var(--mut);float:right;margin:4px 0 -2px 8px;font-style:normal;}
.ec-wa-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
.ec-wa-chips button{background:rgba(34,197,94,.12);color:var(--green-dd);border:1px solid rgba(34,197,94,.3);padding:6px 11px;border-radius:999px;font-size:12px;font-weight:700;transition:.15s;}
.dark .ec-wa-chips button{color:#5ee08a;}
.ec-wa-chips button:hover{background:var(--green);color:#04150b;}
.ec-typing{display:flex;gap:4px;padding:3px 2px;}
.ec-typing i{width:7px;height:7px;border-radius:50%;background:var(--mut);animation:typing 1.2s infinite;}
.ec-typing i:nth-child(2){animation-delay:.2s;}.ec-typing i:nth-child(3){animation-delay:.4s;}
@keyframes typing{0%,60%,100%{opacity:.3;transform:translateY(0);}30%{opacity:1;transform:translateY(-4px);}}
.ec-wa-input{display:flex;align-items:center;gap:10px;padding:11px 12px;background:var(--surf);border-top:1px solid var(--bd);}
.ec-wa-input span{flex:1;font-size:12.5px;color:var(--mut);}
.ec-wa-input button{width:38px;height:38px;border-radius:50%;background:var(--green);color:#04150b;display:grid;place-items:center;flex-shrink:0;}

@media(prefers-reduced-motion:reduce){.ec-root *{animation:none!important;transition:none!important;}}
`}</style>
  );
}
