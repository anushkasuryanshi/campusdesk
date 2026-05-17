import { useState, useEffect } from "react";

const INITIAL_COMPLAINTS = [
  { id: 1001, studentName: "Priya Sharma", rollNo: "CS21B042", email: "priya@campus.edu", category: "WiFi / Internet", title: "No WiFi in Block C Library", description: "The WiFi has been completely non-functional in the Block C library for 3 days. It is severely affecting our studies before exams.", priority: "High", status: "In Progress", date: "2026-05-12", building: "Block C", comments: ["Team assigned. Router replacement scheduled for tomorrow. — IT Dept"] },
  { id: 1002, studentName: "Arjun Mehta", rollNo: "ME20C018", email: "arjun@campus.edu", category: "Classroom Issues", title: "AC not working in Room 204", description: "The air conditioning in Room 204 has been broken since last week. Temperature is unbearable during afternoon sessions.", priority: "Medium", status: "Pending", date: "2026-05-13", building: "Academic Block", comments: [] },
  { id: 1003, studentName: "Sneha Patel", rollNo: "EC22A011", email: "sneha@campus.edu", category: "Cleanliness", title: "Washrooms near Canteen unclean", description: "The washrooms near the canteen are not being cleaned regularly. There is a foul smell and unhygienic conditions.", priority: "High", status: "Resolved", date: "2026-05-10", building: "Canteen Block", comments: ["Deep cleaning done on 11th May. Regular schedule updated. — Housekeeping"] },
  { id: 1004, studentName: "Rahul Verma", rollNo: "IT21D009", email: "rahul@campus.edu", category: "Hostel Facilities", title: "Hot water not available in Hostel 3", description: "Hot water supply has been inconsistent in Hostel Block 3, particularly in the mornings between 6–8 AM.", priority: "Low", status: "Pending", date: "2026-05-14", building: "Hostel Block 3", comments: [] },
  { id: 1005, studentName: "Divya Nair", rollNo: "CS22B067", email: "divya@campus.edu", category: "Library", title: "Insufficient power outlets in library", description: "There are only 4 power outlets in the entire reading hall for over 60 students. Impossible to charge laptops.", priority: "Medium", status: "In Progress", date: "2026-05-11", building: "Central Library", comments: ["Electrician survey done. 20 new outlets to be installed by end of month. — Facilities"] },
];

const CATEGORIES = ["WiFi / Internet", "Classroom Issues", "Cleanliness", "Hostel Facilities", "Library", "Canteen", "Sports Facility", "Transportation", "Other"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Pending", "In Progress", "Resolved"];

const PRIORITY_CONFIG = {
  Low:      { color: "#4ade80", bg: "rgba(74,222,128,0.12)", dot: "#4ade80" },
  Medium:   { color: "#fbbf24", bg: "rgba(251,191,36,0.12)",  dot: "#fbbf24" },
  High:     { color: "#f97316", bg: "rgba(249,115,22,0.12)",  dot: "#f97316" },
  Critical: { color: "#ef4444", bg: "rgba(239,68,68,0.12)",   dot: "#ef4444" },
};

const STATUS_CONFIG = {
  Pending:     { color: "#94a3b8", bg: "rgba(148,163,184,0.12)", label: "Pending" },
  "In Progress": { color: "#60a5fa", bg: "rgba(96,165,250,0.12)", label: "In Progress" },
  Resolved:    { color: "#4ade80", bg: "rgba(74,222,128,0.12)",  label: "Resolved" },
};

const Badge = ({ type, value }) => {
  const cfg = type === "priority" ? PRIORITY_CONFIG[value] : STATUS_CONFIG[value];
  if (!cfg) return null;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, letterSpacing:"0.04em", background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}33`, textTransform:"uppercase" }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:cfg.color, display:"inline-block" }} />
      {value}
    </span>
  );
};

const Toaster = ({ msg, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position:"fixed", bottom:32, right:32, background:"#0f172a", border:"1px solid #334155", color:"#e2e8f0", padding:"14px 22px", borderRadius:12, fontSize:14, fontWeight:500, zIndex:9999, boxShadow:"0 8px 32px rgba(0,0,0,0.4)", display:"flex", alignItems:"center", gap:10 }}>
      <span style={{ color:"#4ade80", fontSize:18 }}>✓</span> {msg}
    </div>
  );
};

export default function App() {
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [view, setView] = useState("student"); // "student" | "admin"
  const [page, setPage] = useState("home"); // home | submit | track | dashboard | detail
  const [selectedId, setSelectedId] = useState(null);
  const [trackId, setTrackId] = useState("");
  const [trackedComplaint, setTrackedComplaint] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const [adminComment, setAdminComment] = useState("");
  const [form, setForm] = useState({ studentName:"", rollNo:"", email:"", category:"", title:"", description:"", priority:"Medium", building:"" });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const nextId = () => Math.max(...complaints.map(c=>c.id)) + 1;

  const validateForm = () => {
    const e = {};
    if (!form.studentName.trim()) e.studentName = "Required";
    if (!form.rollNo.trim()) e.rollNo = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email required";
    if (!form.category) e.category = "Select a category";
    if (!form.title.trim() || form.title.length < 8) e.title = "At least 8 characters";
    if (!form.description.trim() || form.description.length < 20) e.description = "At least 20 characters";
    if (!form.building.trim()) e.building = "Required";
    return e;
  };

  const handleSubmit = () => {
    const e = validateForm();
    if (Object.keys(e).length) { setFormErrors(e); return; }
    setSubmitting(true);
    setTimeout(() => {
      const newComplaint = { ...form, id: nextId(), status:"Pending", date: new Date().toISOString().split("T")[0], comments:[] };
      setComplaints(prev => [newComplaint, ...prev]);
      setToast(`Complaint #${newComplaint.id} submitted successfully!`);
      setForm({ studentName:"", rollNo:"", email:"", category:"", title:"", description:"", priority:"Medium", building:"" });
      setFormErrors({});
      setSubmitting(false);
      setPage("home");
    }, 900);
  };

  const handleTrack = () => {
    const found = complaints.find(c => c.id === parseInt(trackId));
    setTrackedComplaint(found || null);
    if (!found) setToast("No complaint found with that ID.");
  };

  const updateStatus = (id, status) => {
    setComplaints(prev => prev.map(c => c.id===id ? {...c, status} : c));
    setToast(`Status updated to "${status}"`);
  };

  const addComment = (id) => {
    if (!adminComment.trim()) return;
    setComplaints(prev => prev.map(c => c.id===id ? {...c, comments:[...c.comments, adminComment+" — Admin"]} : c));
    setAdminComment("");
    setToast("Comment added!");
  };

  const filtered = complaints.filter(c => {
    if (filterStatus !== "All" && c.status !== filterStatus) return false;
    if (filterPriority !== "All" && c.priority !== filterPriority) return false;
    if (filterCategory !== "All" && c.category !== filterCategory) return false;
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase()) && !c.studentName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c=>c.status==="Pending").length,
    inProgress: complaints.filter(c=>c.status==="In Progress").length,
    resolved: complaints.filter(c=>c.status==="Resolved").length,
    critical: complaints.filter(c=>c.priority==="Critical"||c.priority==="High").length,
  };

  const selectedComplaint = complaints.find(c=>c.id===selectedId);

  // ── STYLES ──
  const S = {
    app: { minHeight:"100vh", background:"#080f1a", color:"#e2e8f0", fontFamily:"'DM Sans', 'Segoe UI', sans-serif", overflowX:"hidden" },
    topbar: { background:"rgba(13,22,38,0.95)", backdropFilter:"blur(20px)", borderBottom:"1px solid #1e2d45", padding:"0 32px", height:60, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 },
    logo: { display:"flex", alignItems:"center", gap:10, fontSize:18, fontWeight:800, color:"#f8fafc", letterSpacing:"-0.02em" },
    logoIcon: { width:32, height:32, background:"linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 },
    navBtns: { display:"flex", gap:4 },
    navBtn: (active) => ({ padding:"6px 16px", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, background: active ? "rgba(59,130,246,0.2)" : "transparent", color: active ? "#60a5fa" : "#64748b", transition:"all .15s" }),
    container: { maxWidth:1100, margin:"0 auto", padding:"32px 24px" },
    hero: { textAlign:"center", padding:"64px 24px 48px" },
    heroTitle: { fontSize:48, fontWeight:900, letterSpacing:"-0.04em", lineHeight:1.1, color:"#f8fafc", marginBottom:16 },
    heroSub: { fontSize:17, color:"#64748b", maxWidth:520, margin:"0 auto 40px" },
    cardGrid: { display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px,1fr))", gap:16, marginBottom:40 },
    card: { background:"rgba(15,23,42,0.8)", border:"1px solid #1e2d45", borderRadius:16, padding:"24px 20px", cursor:"pointer", transition:"all .2s" },
    cardHover: { background:"rgba(30,45,70,0.9)", borderColor:"#334155" },
    primaryBtn: { display:"inline-flex", alignItems:"center", gap:8, padding:"12px 28px", background:"linear-gradient(135deg,#3b82f6,#6366f1)", color:"#fff", border:"none", borderRadius:12, fontSize:15, fontWeight:700, cursor:"pointer", letterSpacing:"-0.01em", transition:"transform .15s,opacity .15s" },
    outlineBtn: { display:"inline-flex", alignItems:"center", gap:8, padding:"12px 28px", background:"transparent", color:"#60a5fa", border:"1px solid #1e4f8c", borderRadius:12, fontSize:15, fontWeight:600, cursor:"pointer", transition:"all .15s" },
    formCard: { background:"rgba(13,22,38,0.9)", border:"1px solid #1e2d45", borderRadius:20, padding:"32px", maxWidth:680, margin:"0 auto" },
    label: { display:"block", fontSize:12, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:6 },
    input: { width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid #1e2d45", borderRadius:10, padding:"11px 14px", color:"#e2e8f0", fontSize:14, outline:"none", boxSizing:"border-box", transition:"border .15s" },
    inputFocus: { borderColor:"#3b82f6" },
    textarea: { width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid #1e2d45", borderRadius:10, padding:"11px 14px", color:"#e2e8f0", fontSize:14, outline:"none", boxSizing:"border-box", resize:"vertical", minHeight:90 },
    select: { width:"100%", background:"#0d1626", border:"1px solid #1e2d45", borderRadius:10, padding:"11px 14px", color:"#e2e8f0", fontSize:14, outline:"none", boxSizing:"border-box" },
    row2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 },
    errText: { color:"#f87171", fontSize:12, marginTop:4 },
    complaintRow: { background:"rgba(13,22,38,0.7)", border:"1px solid #1a2840", borderRadius:14, padding:"18px 20px", marginBottom:12, cursor:"pointer", transition:"all .15s", display:"grid", gridTemplateColumns:"1fr auto", gap:12, alignItems:"start" },
    statCard: (color) => ({ background:`rgba(${color},0.07)`, border:`1px solid rgba(${color},0.2)`, borderRadius:16, padding:"20px", textAlign:"center" }),
    sectionTitle: { fontSize:22, fontWeight:800, letterSpacing:"-0.02em", color:"#f8fafc", marginBottom:20 },
    pill: (active, color="#3b82f6") => ({ padding:"5px 14px", borderRadius:20, border:`1px solid ${active ? color+"88" : "#1e2d45"}`, background: active ? color+"22" : "transparent", color: active ? color : "#475569", fontSize:12, fontWeight:600, cursor:"pointer", transition:"all .15s" }),
    backBtn: { display:"inline-flex", alignItems:"center", gap:6, color:"#64748b", fontSize:13, cursor:"pointer", marginBottom:24, background:"none", border:"none", padding:0 },
    detailCard: { background:"rgba(13,22,38,0.9)", border:"1px solid #1e2d45", borderRadius:20, padding:"28px" },
    commentBubble: { background:"rgba(30,45,70,0.6)", border:"1px solid #1e2d45", borderRadius:10, padding:"10px 14px", fontSize:13, color:"#94a3b8", marginBottom:8 },
    timeline: { position:"relative", paddingLeft:24 },
    timelineDot: (color) => ({ position:"absolute", left:0, top:4, width:10, height:10, borderRadius:"50%", background:color, border:`2px solid #080f1a` }),
  };

  // ── RENDER ──

  const renderHome = () => (
    <div>
      <div style={S.hero}>
        <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(59,130,246,0.1)", border:"1px solid rgba(59,130,246,0.3)", borderRadius:20, padding:"6px 16px", fontSize:12, fontWeight:700, color:"#60a5fa", letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:20 }}>
          🎓 Campus Portal
        </div>
        <div style={S.heroTitle}>
          Your Voice.<br />
          <span style={{ background:"linear-gradient(135deg,#3b82f6,#8b5cf6)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Heard & Resolved.</span>
        </div>
        <p style={S.heroSub}>Submit complaints about campus infrastructure, track resolutions in real-time, and help build a better campus for everyone.</p>
        <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
          <button style={S.primaryBtn} onClick={()=>setPage("submit")}>📝 Submit Complaint</button>
          <button style={S.outlineBtn} onClick={()=>setPage("track")}>🔍 Track Status</button>
        </div>
      </div>

      <div style={{...S.container, paddingTop:0}}>
        <div style={S.cardGrid}>
          {[
            { icon:"📡", title:"WiFi & Internet", count: complaints.filter(c=>c.category==="WiFi / Internet").length },
            { icon:"🏫", title:"Classrooms", count: complaints.filter(c=>c.category==="Classroom Issues").length },
            { icon:"🧹", title:"Cleanliness", count: complaints.filter(c=>c.category==="Cleanliness").length },
            { icon:"🏠", title:"Hostel", count: complaints.filter(c=>c.category==="Hostel Facilities").length },
            { icon:"📚", title:"Library", count: complaints.filter(c=>c.category==="Library").length },
            { icon:"🍽️", title:"Canteen", count: complaints.filter(c=>c.category==="Canteen").length },
          ].map(item => (
            <div key={item.title} style={S.card} onClick={()=>{setFilterCategory(item.title.split(" ")[0]==="WiFi" ? "WiFi / Internet" : item.title+" Issues" in CATEGORIES ? item.title : item.title); setPage("dashboard"); setView("student");}}>
              <div style={{ fontSize:28, marginBottom:8 }}>{item.icon}</div>
              <div style={{ fontSize:15, fontWeight:700, color:"#f8fafc", marginBottom:4 }}>{item.title}</div>
              <div style={{ fontSize:12, color:"#475569" }}>{item.count} complaint{item.count!==1?"s":""}</div>
            </div>
          ))}
        </div>

        <div style={{ background:"linear-gradient(135deg,rgba(59,130,246,0.08),rgba(139,92,246,0.08))", border:"1px solid #1e2d45", borderRadius:20, padding:"28px 32px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:20 }}>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>Total Complaints Filed</div>
            <div style={{ fontSize:40, fontWeight:900, color:"#f8fafc", letterSpacing:"-0.04em" }}>{stats.total}</div>
          </div>
          {[
            { label:"Pending", val:stats.pending, color:"#94a3b8" },
            { label:"In Progress", val:stats.inProgress, color:"#60a5fa" },
            { label:"Resolved", val:stats.resolved, color:"#4ade80" },
            { label:"High Priority", val:stats.critical, color:"#f97316" },
          ].map(s=>(
            <div key={s.label} style={{ textAlign:"center" }}>
              <div style={{ fontSize:28, fontWeight:900, color:s.color }}>{s.val}</div>
              <div style={{ fontSize:11, fontWeight:600, color:"#475569", textTransform:"uppercase" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const FInput = ({ field, label, type="text", placeholder="" }) => (
    <div style={{ marginBottom:16 }}>
      <label style={S.label}>{label}</label>
      <input type={type} placeholder={placeholder} value={form[field]} onChange={e=>setForm(p=>({...p,[field]:e.target.value}))} style={{ ...S.input, borderColor: formErrors[field] ? "#f87171" : "#1e2d45" }} />
      {formErrors[field] && <div style={S.errText}>{formErrors[field]}</div>}
    </div>
  );

  const renderSubmit = () => (
    <div style={S.container}>
      <button style={S.backBtn} onClick={()=>setPage("home")}>← Back</button>
      <div style={S.formCard}>
        <div style={{ marginBottom:28 }}>
          <div style={{ fontSize:24, fontWeight:900, color:"#f8fafc", letterSpacing:"-0.02em", marginBottom:4 }}>Submit a Complaint</div>
          <div style={{ fontSize:14, color:"#475569" }}>All fields are required. You'll receive a tracking ID upon submission.</div>
        </div>

        <div style={{ borderBottom:"1px solid #1e2d45", paddingBottom:20, marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:800, color:"#3b82f6", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:16 }}>Student Information</div>
          <div style={S.row2}>
            <FInput field="studentName" label="Full Name" placeholder="e.g. Priya Sharma" />
            <FInput field="rollNo" label="Roll Number" placeholder="e.g. CS21B042" />
          </div>
          <FInput field="email" label="Email Address" type="email" placeholder="your@campus.edu" />
        </div>

        <div>
          <div style={{ fontSize:11, fontWeight:800, color:"#8b5cf6", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:16 }}>Complaint Details</div>
          <div style={S.row2}>
            <div style={{ marginBottom:16 }}>
              <label style={S.label}>Category</label>
              <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} style={{ ...S.select, borderColor: formErrors.category ? "#f87171":"#1e2d45" }}>
                <option value="">Select category…</option>
                {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
              {formErrors.category && <div style={S.errText}>{formErrors.category}</div>}
            </div>
            <div style={{ marginBottom:16 }}>
              <label style={S.label}>Priority</label>
              <select value={form.priority} onChange={e=>setForm(p=>({...p,priority:e.target.value}))} style={S.select}>
                {PRIORITIES.map(p=><option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <FInput field="building" label="Building / Location" placeholder="e.g. Block C, Hostel 2, Main Canteen" />
          <FInput field="title" label="Complaint Title" placeholder="Brief summary of the issue" />
          <div style={{ marginBottom:20 }}>
            <label style={S.label}>Detailed Description</label>
            <textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Describe the issue in detail — what happened, when, how it's affecting you…" style={{ ...S.textarea, borderColor: formErrors.description ? "#f87171":"#1e2d45" }} rows={4} />
            {formErrors.description && <div style={S.errText}>{formErrors.description}</div>}
          </div>
          <button style={{ ...S.primaryBtn, width:"100%", justifyContent:"center", opacity: submitting ? 0.7:1 }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? "⏳ Submitting…" : "🚀 Submit Complaint"}
          </button>
        </div>
      </div>
    </div>
  );

  const renderTrack = () => (
    <div style={S.container}>
      <button style={S.backBtn} onClick={()=>setPage("home")}>← Back</button>
      <div style={S.formCard}>
        <div style={{ fontSize:24, fontWeight:900, color:"#f8fafc", marginBottom:6, letterSpacing:"-0.02em" }}>Track Your Complaint</div>
        <div style={{ fontSize:14, color:"#475569", marginBottom:24 }}>Enter your Complaint ID to view the current status and updates.</div>
        <div style={{ display:"flex", gap:10 }}>
          <input value={trackId} onChange={e=>setTrackId(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleTrack()} placeholder="Enter Complaint ID (e.g. 1001)" style={{ ...S.input, flex:1 }} />
          <button style={{ ...S.primaryBtn, padding:"11px 20px" }} onClick={handleTrack}>Search</button>
        </div>

        {trackedComplaint && (
          <div style={{ marginTop:28, borderTop:"1px solid #1e2d45", paddingTop:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16, flexWrap:"wrap", gap:8 }}>
              <div>
                <div style={{ fontSize:11, color:"#475569", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>Complaint #{trackedComplaint.id}</div>
                <div style={{ fontSize:18, fontWeight:800, color:"#f8fafc" }}>{trackedComplaint.title}</div>
              </div>
              <Badge type="status" value={trackedComplaint.status} />
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
              {[
                ["Category", trackedComplaint.category],
                ["Priority", trackedComplaint.priority],
                ["Location", trackedComplaint.building],
                ["Filed On", trackedComplaint.date],
              ].map(([k,v])=>(
                <div key={k} style={{ background:"rgba(255,255,255,0.03)", borderRadius:10, padding:"12px 14px" }}>
                  <div style={{ fontSize:11, color:"#475569", fontWeight:700, textTransform:"uppercase", marginBottom:2 }}>{k}</div>
                  <div style={{ fontSize:13, color:"#cbd5e1", fontWeight:600 }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ background:"rgba(255,255,255,0.03)", borderRadius:10, padding:"14px", marginBottom:16 }}>
              <div style={{ fontSize:11, color:"#475569", fontWeight:700, textTransform:"uppercase", marginBottom:6 }}>Description</div>
              <div style={{ fontSize:13, color:"#94a3b8", lineHeight:1.6 }}>{trackedComplaint.description}</div>
            </div>

            {trackedComplaint.comments.length>0 && (
              <div>
                <div style={{ fontSize:11, color:"#475569", fontWeight:700, textTransform:"uppercase", marginBottom:10 }}>Admin Updates</div>
                {trackedComplaint.comments.map((c,i)=>(
                  <div key={i} style={S.commentBubble}>💬 {c}</div>
                ))}
              </div>
            )}

            {/* Progress Steps */}
            <div style={{ marginTop:20 }}>
              <div style={{ fontSize:11, color:"#475569", fontWeight:700, textTransform:"uppercase", marginBottom:12 }}>Progress</div>
              <div style={{ display:"flex", alignItems:"center", gap:0 }}>
                {["Pending","In Progress","Resolved"].map((s,i)=>{
                  const idx = ["Pending","In Progress","Resolved"].indexOf(trackedComplaint.status);
                  const done = i <= idx;
                  return (
                    <div key={s} style={{ display:"flex", alignItems:"center", flex:i<2?1:"auto" }}>
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                        <div style={{ width:28, height:28, borderRadius:"50%", background: done ? "linear-gradient(135deg,#3b82f6,#6366f1)" : "#1e2d45", border:`2px solid ${done?"#3b82f6":"#334155"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>
                          {done ? "✓" : ""}
                        </div>
                        <div style={{ fontSize:10, color: done?"#60a5fa":"#334155", fontWeight:600, whiteSpace:"nowrap" }}>{s}</div>
                      </div>
                      {i<2 && <div style={{ flex:1, height:2, background: i<idx?"#3b82f6":"#1e2d45", margin:"0 6px", marginBottom:18 }} />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div style={S.container}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24, flexWrap:"wrap", gap:12 }}>
        <div style={S.sectionTitle}>Admin Dashboard</div>
        <div style={{ fontSize:13, color:"#475569" }}>
          Showing <span style={{ color:"#f8fafc", fontWeight:700 }}>{filtered.length}</span> of {complaints.length} complaints
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:24 }}>
        {[
          { label:"Total", val:stats.total, color:"99,179,237", icon:"📋" },
          { label:"Pending", val:stats.pending, color:"148,163,184", icon:"⏳" },
          { label:"In Progress", val:stats.inProgress, color:"96,165,250", icon:"🔄" },
          { label:"Resolved", val:stats.resolved, color:"74,222,128", icon:"✅" },
        ].map(s=>(
          <div key={s.label} style={S.statCard(s.color)}>
            <div style={{ fontSize:20 }}>{s.icon}</div>
            <div style={{ fontSize:28, fontWeight:900, color:`rgb(${s.color})`, letterSpacing:"-0.03em" }}>{s.val}</div>
            <div style={{ fontSize:11, color:"#475569", fontWeight:700, textTransform:"uppercase" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ background:"rgba(13,22,38,0.8)", border:"1px solid #1e2d45", borderRadius:14, padding:"16px 20px", marginBottom:20 }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
          <input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="🔍  Search complaints…" style={{ ...S.input, width:220 }} />
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {["All",...STATUSES].map(s=><span key={s} style={S.pill(filterStatus===s)} onClick={()=>setFilterStatus(s)}>{s}</span>)}
          </div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {["All",...PRIORITIES].map(p=><span key={p} style={S.pill(filterPriority===p, PRIORITY_CONFIG[p]?.color||"#3b82f6")} onClick={()=>setFilterPriority(p)}>{p}</span>)}
          </div>
        </div>
      </div>

      {/* Table */}
      <div>
        {filtered.length===0 && (
          <div style={{ textAlign:"center", padding:"48px 24px", color:"#334155", fontSize:15 }}>
            No complaints match your filters.
          </div>
        )}
        {filtered.map(c=>(
          <div key={c.id} style={S.complaintRow} onClick={()=>{setSelectedId(c.id);setPage("detail");}}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <span style={{ fontSize:11, fontWeight:800, color:"#475569", letterSpacing:"0.04em" }}>#{c.id}</span>
                <Badge type="status" value={c.status} />
                <Badge type="priority" value={c.priority} />
              </div>
              <div style={{ fontSize:15, fontWeight:700, color:"#f8fafc", marginBottom:4 }}>{c.title}</div>
              <div style={{ fontSize:12, color:"#475569" }}>
                {c.studentName} · {c.rollNo} · {c.category} · {c.building} · {c.date}
              </div>
            </div>
            <div style={{ color:"#475569", fontSize:18, marginTop:2 }}>›</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderDetail = () => {
    if (!selectedComplaint) return null;
    const c = selectedComplaint;
    return (
      <div style={S.container}>
        <button style={S.backBtn} onClick={()=>setPage("dashboard")}>← Back to Dashboard</button>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:20, alignItems:"start" }}>
          <div>
            <div style={S.detailCard}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:10 }}>
                <div>
                  <div style={{ fontSize:11, color:"#475569", fontWeight:800, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>Complaint #{c.id}</div>
                  <div style={{ fontSize:22, fontWeight:900, color:"#f8fafc", letterSpacing:"-0.02em" }}>{c.title}</div>
                </div>
                <div style={{ display:"flex", gap:6 }}><Badge type="status" value={c.status} /><Badge type="priority" value={c.priority} /></div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10, marginBottom:20 }}>
                {[["Student",c.studentName],["Roll No",c.rollNo],["Email",c.email],["Category",c.category],["Location",c.building],["Filed On",c.date]].map(([k,v])=>(
                  <div key={k} style={{ background:"rgba(255,255,255,0.03)", borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:10, color:"#475569", fontWeight:800, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:3 }}>{k}</div>
                    <div style={{ fontSize:13, color:"#cbd5e1", fontWeight:600 }}>{v}</div>
                  </div>
                ))}
              </div>

              <div style={{ background:"rgba(255,255,255,0.03)", borderRadius:10, padding:"16px", marginBottom:20 }}>
                <div style={{ fontSize:11, color:"#475569", fontWeight:800, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:8 }}>Description</div>
                <div style={{ fontSize:14, color:"#94a3b8", lineHeight:1.7 }}>{c.description}</div>
              </div>

              <div>
                <div style={{ fontSize:11, color:"#475569", fontWeight:800, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:10 }}>Admin Comments</div>
                {c.comments.length===0 && <div style={{ fontSize:13, color:"#334155", fontStyle:"italic" }}>No comments yet.</div>}
                {c.comments.map((cm,i)=>(
                  <div key={i} style={S.commentBubble}>💬 {cm}</div>
                ))}
                {view==="admin" && (
                  <div style={{ display:"flex", gap:8, marginTop:10 }}>
                    <input value={adminComment} onChange={e=>setAdminComment(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addComment(c.id)} placeholder="Add a comment or update…" style={{ ...S.input, flex:1 }} />
                    <button style={{ ...S.primaryBtn, padding:"10px 16px" }} onClick={()=>addComment(c.id)}>Post</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {view==="admin" && (
            <div style={S.detailCard}>
              <div style={{ fontSize:14, fontWeight:800, color:"#f8fafc", marginBottom:16 }}>Update Status</div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {STATUSES.map(s=>(
                  <button key={s} onClick={()=>updateStatus(c.id,s)} style={{ padding:"10px 16px", borderRadius:10, border:`1px solid ${c.status===s?"#3b82f688":"#1e2d45"}`, background: c.status===s ? "rgba(59,130,246,0.15)":"transparent", color: c.status===s?"#60a5fa":"#475569", fontSize:13, fontWeight:700, cursor:"pointer", textAlign:"left", transition:"all .15s" }}>
                    {c.status===s?"● ":""}{s}
                  </button>
                ))}
              </div>
              <div style={{ borderTop:"1px solid #1e2d45", marginTop:20, paddingTop:16 }}>
                <div style={{ fontSize:14, fontWeight:800, color:"#f8fafc", marginBottom:12 }}>Change Priority</div>
                <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                  {PRIORITIES.map(p=>(
                    <button key={p} onClick={()=>{setComplaints(prev=>prev.map(x=>x.id===c.id?{...x,priority:p}:x));setToast(`Priority set to ${p}`);}} style={{ padding:"8px 14px", borderRadius:8, border:`1px solid ${c.priority===p?PRIORITY_CONFIG[p].color+"88":"#1e2d45"}`, background: c.priority===p ? PRIORITY_CONFIG[p].bg:"transparent", color: c.priority===p?PRIORITY_CONFIG[p].color:"#475569", fontSize:12, fontWeight:700, cursor:"pointer", textAlign:"left", transition:"all .15s" }}>
                      {c.priority===p?"● ":""}{p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={S.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800;900&display=swap" rel="stylesheet" />

      {/* Topbar */}
      <div style={S.topbar}>
        <div style={S.logo} onClick={()=>{setPage("home");setFilterStatus("All");setFilterPriority("All");setFilterCategory("All");setSearchQuery("");}} className="cursor-pointer">
          <div style={S.logoIcon}>🎓</div>
          <span>CampusDesk</span>
          <span style={{ fontSize:11, color:"#334155", fontWeight:500 }}>| Complaint Portal</span>
        </div>
        <div style={S.navBtns}>
          <button style={S.navBtn(view==="student"&&page!=="dashboard"&&page!=="detail")} onClick={()=>{setView("student");setPage("home");}}>Student</button>
          <button style={S.navBtn(page==="submit")} onClick={()=>{setView("student");setPage("submit");}}>Submit</button>
          <button style={S.navBtn(page==="track")} onClick={()=>{setView("student");setPage("track");}}>Track</button>
          <button style={{ ...S.navBtn(view==="admin"), background: view==="admin"?"rgba(139,92,246,0.2)":"transparent", color: view==="admin"?"#a78bfa":"#64748b" }} onClick={()=>{setView("admin");setPage("dashboard");}}>
            🔐 Admin
          </button>
        </div>
      </div>

      {/* Main */}
      {page==="home" && renderHome()}
      {page==="submit" && renderSubmit()}
      {page==="track" && renderTrack()}
      {(page==="dashboard"||view==="admin"&&page==="home") && page!=="detail" && page!=="submit" && page!=="track" && renderDashboard()}
      {page==="detail" && renderDetail()}

      {toast && <Toaster msg={toast} onDone={()=>setToast(null)} />}
    </div>
  );
}