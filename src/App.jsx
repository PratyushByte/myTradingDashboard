import { useState, useEffect } from "react";

const STORAGE_KEY = "apex_trades_v3";

const initialTrades = [
  { id:1, stock:"IDFC First Bank Ltd", ticker:"IDFC", buyQty:424, buyPrice:70.34, sellQty:424, sellPrice:72.32, pnl:838, status:"closed", buyDate:"2026-02-23", sellDate:"2026-03-02", month:"Mar 2026", sector:"Banking" },
  { id:2, stock:"Nippon India ETF Gold Bees", ticker:"GOLD", buyQty:86, buyPrice:116.10, sellQty:86, sellPrice:130.18, pnl:1210, status:"closed", buyDate:"2026-02-02", sellDate:"2026-02-23", month:"Feb 2026", sector:"ETF" },
  { id:3, stock:"Nippon India Silver ETF", ticker:"SILV", buyQty:48, buyPrice:207.98, sellQty:48, sellPrice:251, pnl:2064, status:"closed", buyDate:"2026-02-02", sellDate:"2026-02-23", month:"Feb 2026", sector:"ETF" },
  { id:4, stock:"Nippon India Silver ETF", ticker:"SILV", buyQty:28, buyPrice:252.50, sellQty:28, sellPrice:251, pnl:-42, status:"closed", buyDate:"2026-02-01", sellDate:"2026-02-23", month:"Feb 2026", sector:"ETF" },
  { id:5, stock:"Reliance Industries Ltd", ticker:"RELI", buyQty:23, buyPrice:1331.20, sellQty:null, sellPrice:null, pnl:null, status:"open", buyDate:"2026-03-04", sellDate:null, month:"Mar 2026", sector:"Energy" },
  { id:6, stock:"HDFC Silver ETF", ticker:"HDFC", buyQty:297, buyPrice:254.37, sellQty:null, sellPrice:null, pnl:null, status:"open", buyDate:"2026-03-04", sellDate:null, month:"Mar 2026", sector:"ETF" },
];

const SECTORS = ["Banking","ETF","Energy","IT","FMCG","Auto","Pharma","Infra","Other"];
const MONTHS_LIST = ["Jan 2026","Feb 2026","Mar 2026","Apr 2026","May 2026","Jun 2026"];

function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(Math.abs(target) * ease));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target]);
  return val;
}

function StatCard({ label, value, color, delay = 0, sub, icon }) {
  const [vis, setVis] = useState(false);
  const num = useCountUp(vis ? value : 0);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);

  const colors = {
    green:  { text:"#0F7B3E", bg:"#EDFAF3", border:"#A7F3C8", accent:"#16A34A" },
    red:    { text:"#B91C1C", bg:"#FEF2F2", border:"#FCA5A5", accent:"#DC2626" },
    gold:   { text:"#92400E", bg:"#FFFBEB", border:"#FDE68A", accent:"#D97706" },
    blue:   { text:"#1E40AF", bg:"#EFF6FF", border:"#BFDBFE", accent:"#2563EB" },
    purple: { text:"#6B21A8", bg:"#FAF5FF", border:"#DDD6FE", accent:"#7C3AED" },
  };
  const c = colors[color] || colors.blue;

  return (
    <div style={{
      background: c.bg, border: `1px solid ${c.border}`, borderRadius: 16,
      padding: "22px 22px 18px", position: "relative", overflow: "hidden",
      opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(16px)",
      transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      boxShadow: `0 1px 3px rgba(0,0,0,0.06), 0 4px 12px ${c.border}80`
    }}>
      <div style={{ position:"absolute", top:-10, right:-10, fontSize:48, opacity:0.07 }}>{icon}</div>
      <div style={{ color: c.accent, fontSize:10, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8, fontFamily:"'Space Mono',monospace" }}>{label}</div>
      <div style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:"clamp(22px,2.5vw,30px)", fontWeight:700, color: c.text, lineHeight:1 }}>
        {value < 0 ? "−" : ""}₹{num.toLocaleString("en-IN")}
      </div>
      {sub && <div style={{ color: c.accent, fontSize:11, marginTop:8, opacity:0.7, fontFamily:"'Space Mono',monospace" }}>{sub}</div>}
    </div>
  );
}

function Badge({ type }) {
  const styles = {
    win:  { bg:"#EDFAF3", color:"#0F7B3E", border:"#A7F3C8", label:"WIN" },
    loss: { bg:"#FEF2F2", color:"#B91C1C", border:"#FCA5A5", label:"LOSS" },
    open: { bg:"#FFFBEB", color:"#92400E", border:"#FDE68A", label:"LIVE" },
  };
  const s = styles[type] || styles.open;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:s.bg, color:s.color, border:`1px solid ${s.border}`, borderRadius:20, padding:"3px 10px", fontSize:10, fontWeight:700, letterSpacing:1.5, fontFamily:"'Space Mono',monospace" }}>
      {type === "open" && <span style={{ width:5, height:5, borderRadius:"50%", background:"#F59E0B", display:"inline-block", animation:"pulse 2s infinite" }} />}
      {s.label}
    </span>
  );
}

function TradeRow({ trade, onEdit, onDelete, idx }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 60 + idx * 50); return () => clearTimeout(t); }, []);
  const isPos = trade.pnl > 0, isNeg = trade.pnl < 0, isOpen = trade.status === "open";
  const invested = Math.round(trade.buyQty * trade.buyPrice);
  const pct = trade.pnl ? ((trade.pnl / invested) * 100).toFixed(2) : null;
  const days = trade.sellDate
    ? Math.ceil((new Date(trade.sellDate) - new Date(trade.buyDate)) / 86400000)
    : Math.ceil((Date.now() - new Date(trade.buyDate)) / 86400000);
  const type = isOpen ? "open" : isPos ? "win" : "loss";
  const tickerColors = { win:"#0F7B3E", loss:"#B91C1C", open:"#92400E" };

  return (
    <div style={{
      display:"grid", gridTemplateColumns:"2.4fr 1.2fr 1.2fr 1.1fr 0.9fr 0.8fr auto",
      alignItems:"center", padding:"0 24px",
      borderBottom:"1px solid #F1F5F9",
      opacity:vis?1:0, transform:vis?"translateX(0)":"translateX(-8px)",
      transition:"opacity 0.45s, transform 0.45s, background 0.15s",
    }}
      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFF"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      {/* Stock */}
      <div style={{ padding:"16px 12px 16px 0", display:"flex", alignItems:"center", gap:12 }}>
        <div style={{
          width:40, height:40, borderRadius:11, flexShrink:0,
          background: isOpen ? "#FFFBEB" : isPos ? "#EDFAF3" : "#FEF2F2",
          border: `1.5px solid ${isOpen ? "#FDE68A" : isPos ? "#A7F3C8" : "#FCA5A5"}`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:10, fontWeight:700, color: tickerColors[type], fontFamily:"'Space Mono',monospace",
        }}>
          {trade.ticker}
        </div>
        <div>
          <div style={{ color:"#0F172A", fontWeight:600, fontSize:14, lineHeight:1.3 }}>{trade.stock}</div>
          <div style={{ color:"#94A3B8", fontSize:11, marginTop:2, fontFamily:"'Space Mono',monospace" }}>{trade.sector} · {days}d hold</div>
        </div>
      </div>

      {/* Buy */}
      <div style={{ padding:"16px 10px" }}>
        <div style={{ color:"#334155", fontSize:12.5, fontFamily:"'Space Mono',monospace" }}>{trade.buyQty} × ₹{trade.buyPrice}</div>
        <div style={{ color:"#CBD5E1", fontSize:11, marginTop:3, fontFamily:"'Space Mono',monospace" }}>{trade.buyDate}</div>
      </div>

      {/* Sell */}
      <div style={{ padding:"16px 10px" }}>
        {trade.sellPrice ? (
          <>
            <div style={{ color:"#334155", fontSize:12.5, fontFamily:"'Space Mono',monospace" }}>{trade.sellQty} × ₹{trade.sellPrice}</div>
            <div style={{ color:"#CBD5E1", fontSize:11, marginTop:3, fontFamily:"'Space Mono',monospace" }}>{trade.sellDate}</div>
          </>
        ) : (
          <div style={{ display:"flex", alignItems:"center", gap:7 }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"#F59E0B", display:"inline-block", animation:"pulse 2s infinite", flexShrink:0 }} />
            <span style={{ color:"#94A3B8", fontSize:12, fontFamily:"'Space Mono',monospace" }}>Active</span>
          </div>
        )}
      </div>

      {/* P&L */}
      <div style={{ padding:"16px 10px" }}>
        {trade.pnl != null ? (
          <>
            <div style={{ fontFamily:"'Space Mono',monospace", fontWeight:700, fontSize:14, color: isPos ? "#0F7B3E" : "#B91C1C" }}>
              {isPos ? "+" : "−"}₹{Math.abs(trade.pnl).toLocaleString("en-IN")}
            </div>
            <div style={{ fontSize:11, marginTop:2, fontFamily:"'Space Mono',monospace", color: isPos ? "#16A34A" : "#DC2626", opacity:0.8 }}>
              {isPos ? "+" : ""}{pct}%
            </div>
          </>
        ) : <span style={{ color:"#CBD5E1", fontFamily:"'Space Mono',monospace" }}>—</span>}
      </div>

      {/* Invested */}
      <div style={{ padding:"16px 10px", color:"#64748B", fontSize:12.5, fontFamily:"'Space Mono',monospace" }}>
        ₹{invested.toLocaleString("en-IN")}
      </div>

      {/* Status */}
      <div style={{ padding:"16px 10px" }}>
        <Badge type={type} />
      </div>

      {/* Actions */}
      <div style={{ padding:"16px 0 16px 10px", display:"flex", gap:6 }}>
        <button onClick={() => onEdit(trade)} title="Edit"
          style={{ background:"#F1F5F9", border:"1px solid #E2E8F0", color:"#64748B", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:13, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background="#EFF6FF"; e.currentTarget.style.color="#2563EB"; e.currentTarget.style.borderColor="#BFDBFE"; }}
          onMouseLeave={e => { e.currentTarget.style.background="#F1F5F9"; e.currentTarget.style.color="#64748B"; e.currentTarget.style.borderColor="#E2E8F0"; }}
        >✎</button>
        <button onClick={() => onDelete(trade.id)} title="Delete"
          style={{ background:"#F1F5F9", border:"1px solid #E2E8F0", color:"#64748B", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:13, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background="#FEF2F2"; e.currentTarget.style.color="#DC2626"; e.currentTarget.style.borderColor="#FCA5A5"; }}
          onMouseLeave={e => { e.currentTarget.style.background="#F1F5F9"; e.currentTarget.style.color="#64748B"; e.currentTarget.style.borderColor="#E2E8F0"; }}
        >✕</button>
      </div>
    </div>
  );
}

const lbl = { display:"block", color:"#64748B", fontSize:10, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:6, fontFamily:"'Space Mono',monospace" };
const inp = { width:"100%", background:"#F8FAFC", border:"1.5px solid #E2E8F0", borderRadius:10, padding:"11px 14px", color:"#0F172A", fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"'Space Mono',monospace", transition:"border 0.2s, box-shadow 0.2s" };

function Modal({ onClose, onSave, editTrade }) {
  const [form, setForm] = useState(editTrade || { stock:"", ticker:"", sector:"ETF", buyQty:"", buyPrice:"", sellQty:"", sellPrice:"", buyDate:"", sellDate:"", month:"Mar 2026" });
  useEffect(() => { if (editTrade) setForm(editTrade); }, [editTrade]);
  const s = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const pnl = form.sellPrice && form.sellQty ? Math.round((+form.sellPrice - +form.buyPrice) * +form.sellQty) : null;
  const invested = form.buyQty && form.buyPrice ? Math.round(+form.buyQty * +form.buyPrice) : null;

  const save = () => {
    if (!form.stock || !form.buyQty || !form.buyPrice) return;
    const status = form.sellPrice && form.sellQty ? "closed" : "open";
    onSave({ ...form, pnl, status, buyQty:+form.buyQty, buyPrice:+form.buyPrice, sellQty:form.sellQty?+form.sellQty:null, sellPrice:form.sellPrice?+form.sellPrice:null });
    onClose();
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(15,23,42,0.5)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(8px)" }}>
      <div style={{ background:"#FFFFFF", border:"1px solid #E2E8F0", borderRadius:20, padding:36, width:520, maxWidth:"95vw", maxHeight:"92vh", overflowY:"auto", boxShadow:"0 24px 60px rgba(15,23,42,0.15), 0 4px 16px rgba(15,23,42,0.08)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
          <div>
            <h3 style={{ color:"#0F172A", fontFamily:"'Playfair Display',Georgia,serif", fontSize:22, fontWeight:700, margin:0 }}>{editTrade ? "Edit Position" : "Log a Trade"}</h3>
            <p style={{ color:"#94A3B8", fontSize:12, margin:"4px 0 0", fontFamily:"'Space Mono',monospace" }}>Fill in the details below</p>
          </div>
          <button onClick={onClose} style={{ background:"#F1F5F9", border:"1px solid #E2E8F0", color:"#64748B", cursor:"pointer", width:36, height:36, borderRadius:10, fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>

        <div style={{ display:"grid", gap:16 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            <div style={{ gridColumn:"1/-1" }}>
              <label style={lbl}>Stock Name</label>
              <input style={inp} value={form.stock} onChange={e=>s("stock",e.target.value)} placeholder="e.g. Reliance Industries Ltd"
                onFocus={e=>{e.target.style.border="1.5px solid #6366F1";e.target.style.boxShadow="0 0 0 3px rgba(99,102,241,0.1)"}}
                onBlur={e=>{e.target.style.border="1.5px solid #E2E8F0";e.target.style.boxShadow="none"}} />
            </div>
            <div>
              <label style={lbl}>Ticker Symbol</label>
              <input style={inp} value={form.ticker||""} onChange={e=>s("ticker",e.target.value.toUpperCase())} placeholder="RELIANCE"
                onFocus={e=>{e.target.style.border="1.5px solid #6366F1";e.target.style.boxShadow="0 0 0 3px rgba(99,102,241,0.1)"}}
                onBlur={e=>{e.target.style.border="1.5px solid #E2E8F0";e.target.style.boxShadow="none"}} />
            </div>
            <div>
              <label style={lbl}>Sector</label>
              <select style={inp} value={form.sector} onChange={e=>s("sector",e.target.value)}
                onFocus={e=>{e.target.style.border="1.5px solid #6366F1"}}
                onBlur={e=>{e.target.style.border="1.5px solid #E2E8F0"}}>
                {SECTORS.map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
          </div>

          <div style={{ height:1, background:"#F1F5F9" }} />

          <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:12, padding:"16px 18px" }}>
            <div style={{ color:"#15803D", fontSize:10, fontWeight:700, letterSpacing:2, textTransform:"uppercase", fontFamily:"'Space Mono',monospace", marginBottom:12 }}>📈 Buy Details</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
              {[["Quantity","buyQty","number","100"],["Price ₹","buyPrice","number","245.50"],["Date","buyDate","date",""]].map(([l,k,t,p])=>(
                <div key={k}>
                  <label style={{...lbl,color:"#15803D"}}>{l}</label>
                  <input style={{...inp,background:"#FFFFFF",borderColor:"#BBF7D0"}} type={t} value={form[k]||""} onChange={e=>s(k,e.target.value)} placeholder={p}
                    onFocus={e=>{e.target.style.border="1.5px solid #16A34A";e.target.style.boxShadow="0 0 0 3px rgba(22,163,74,0.1)"}}
                    onBlur={e=>{e.target.style.border="1.5px solid #BBF7D0";e.target.style.boxShadow="none"}} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ background:"#FFF7F7", border:"1px solid #FECAca", borderRadius:12, padding:"16px 18px" }}>
            <div style={{ color:"#B91C1C", fontSize:10, fontWeight:700, letterSpacing:2, textTransform:"uppercase", fontFamily:"'Space Mono',monospace", marginBottom:12 }}>
              📉 Sell Details <span style={{ color:"#FCA5A5", fontWeight:400, textTransform:"none", letterSpacing:0 }}>— leave blank if still open</span>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
              {[["Quantity","sellQty","number","—"],["Price ₹","sellPrice","number","—"],["Date","sellDate","date",""]].map(([l,k,t,p])=>(
                <div key={k}>
                  <label style={{...lbl,color:"#B91C1C"}}>{l}</label>
                  <input style={{...inp,background:"#FFFFFF",borderColor:"#FECAca"}} type={t} value={form[k]||""} onChange={e=>s(k,e.target.value)} placeholder={p}
                    onFocus={e=>{e.target.style.border="1.5px solid #DC2626";e.target.style.boxShadow="0 0 0 3px rgba(220,38,38,0.08)"}}
                    onBlur={e=>{e.target.style.border="1.5px solid #FECAca";e.target.style.boxShadow="none"}} />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label style={lbl}>Month</label>
            <select style={inp} value={form.month} onChange={e=>s("month",e.target.value)}>
              {MONTHS_LIST.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>

          {(pnl != null || invested != null) && (
            <div style={{ display:"grid", gridTemplateColumns: pnl != null && invested != null ? "1fr 1fr" : "1fr", gap:12 }}>
              {invested != null && (
                <div style={{ background:"#F8FAFC", border:"1px solid #E2E8F0", borderRadius:10, padding:"14px 16px" }}>
                  <div style={{ color:"#94A3B8", fontSize:10, fontFamily:"'Space Mono',monospace", letterSpacing:1.5, marginBottom:4 }}>CAPITAL DEPLOYED</div>
                  <div style={{ color:"#0F172A", fontFamily:"'Space Mono',monospace", fontWeight:700, fontSize:18 }}>₹{invested.toLocaleString("en-IN")}</div>
                </div>
              )}
              {pnl != null && (
                <div style={{ background: pnl>=0?"#EDFAF3":"#FEF2F2", border:`1px solid ${pnl>=0?"#A7F3C8":"#FCA5A5"}`, borderRadius:10, padding:"14px 16px" }}>
                  <div style={{ color: pnl>=0?"#16A34A":"#DC2626", fontSize:10, fontFamily:"'Space Mono',monospace", letterSpacing:1.5, marginBottom:4 }}>REALISED P&L</div>
                  <div style={{ color: pnl>=0?"#0F7B3E":"#B91C1C", fontFamily:"'Space Mono',monospace", fontWeight:700, fontSize:18 }}>
                    {pnl>=0?"+":"−"}₹{Math.abs(pnl).toLocaleString("en-IN")}
                  </div>
                </div>
              )}
            </div>
          )}

          <button onClick={save} style={{ background:"linear-gradient(135deg,#6366F1,#4F46E5)", color:"#FFF", border:"none", borderRadius:12, padding:"14px 0", fontFamily:"'Space Mono',monospace", fontWeight:700, fontSize:12, cursor:"pointer", letterSpacing:2, textTransform:"uppercase", boxShadow:"0 4px 16px rgba(99,102,241,0.3)", marginTop:4, transition:"transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 8px 24px rgba(99,102,241,0.4)"}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 4px 16px rgba(99,102,241,0.3)"}}
          >{editTrade ? "Update Position" : "Add Position"}</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [trades, setTrades] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : initialTrades; } catch { return initialTrades; }
  });
  const [fMonth, setFMonth] = useState("All");
  const [fStatus, setFStatus] = useState("all");
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState(null);
  const [sort, setSort] = useState("date");

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trades)); } catch {} }, [trades]);

  const closed = trades.filter(t => t.status === "closed");
  const openT = trades.filter(t => t.status === "open");
  const wins = closed.filter(t => t.pnl > 0);
  const losses = closed.filter(t => t.pnl < 0);
  const netPnl = closed.reduce((s,t) => s + t.pnl, 0);
  const winRate = closed.length ? Math.round(wins.length / closed.length * 100) : 0;
  const totalInv = trades.reduce((s,t) => s + t.buyQty * t.buyPrice, 0);
  const months = ["All", ...Array.from(new Set(trades.map(t => t.month))).sort()];
  const maxPnl = Math.max(...closed.map(t => Math.abs(t.pnl)), 1);

  const filtered = trades
    .filter(t => fMonth === "All" || t.month === fMonth)
    .filter(t => fStatus === "all" || (fStatus==="open" ? t.status==="open" : fStatus==="win" ? t.pnl>0 : fStatus==="loss" ? t.pnl<0 : true))
    .sort((a,b) => sort==="date" ? new Date(b.buyDate)-new Date(a.buyDate) : sort==="pnl" ? (b.pnl||0)-(a.pnl||0) : (b.buyQty*b.buyPrice)-(a.buyQty*a.buyPrice));

  const filteredPnl = filtered.reduce((s,t) => s + (t.pnl||0), 0);

  return (
    <div style={{ minHeight:"100vh", background:"#F8FAFC", color:"#0F172A" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Playfair+Display:wght@600;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(1.5)} }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-thumb { background:#CBD5E1; border-radius:2px; }
        input[type=date]::-webkit-calendar-picker-indicator { cursor:pointer; opacity:0.5; }
      `}</style>

      {/* Top accent bar */}
      <div style={{ height:4, background:"linear-gradient(90deg,#6366F1,#8B5CF6,#A855F7,#EC4899)", position:"sticky", top:0, zIndex:20 }} />

      <div style={{ maxWidth:1260, margin:"0 auto", padding:"0 28px 80px" }}>

        {/* HEADER */}
        <div style={{ paddingTop:40, paddingBottom:36, display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:20, borderBottom:"2px solid #F1F5F9" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#6366F1,#8B5CF6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, color:"#FFF", boxShadow:"0 4px 14px rgba(99,102,241,0.35)" }}>◈</div>
              <span style={{ color:"#94A3B8", fontSize:11, fontWeight:700, letterSpacing:3, textTransform:"uppercase", fontFamily:"'Space Mono',monospace" }}>Apex Portfolio</span>
            </div>
            <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:"clamp(28px,4vw,44px)", fontWeight:700, letterSpacing:-1, lineHeight:1.05, color:"#0F172A" }}>
              Trade <span style={{ background:"linear-gradient(135deg,#6366F1,#A855F7)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Intelligence</span>
            </h1>
            <p style={{ color:"#94A3B8", fontSize:12, marginTop:8, fontFamily:"'Space Mono',monospace" }}>
              {new Date().toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
            </p>
          </div>
          <button onClick={() => { setEdit(null); setModal(true); }}
            style={{ background:"linear-gradient(135deg,#6366F1,#4F46E5)", color:"#FFF", border:"none", borderRadius:13, padding:"13px 28px", fontFamily:"'Space Mono',monospace", fontWeight:700, fontSize:11, cursor:"pointer", display:"flex", alignItems:"center", gap:10, letterSpacing:1.5, textTransform:"uppercase", boxShadow:"0 4px 20px rgba(99,102,241,0.35)", transition:"transform 0.2s,box-shadow 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 8px 28px rgba(99,102,241,0.45)"}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 4px 20px rgba(99,102,241,0.35)"}}
          ><span style={{ fontSize:20, lineHeight:1, marginTop:-2 }}>+</span> New Position</button>
        </div>

        {/* STATS */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))", gap:14, marginTop:32, marginBottom:28 }}>
          <StatCard label="Net P&L" value={netPnl} color={netPnl>=0?"green":"red"} delay={0} icon="₹" sub={`${winRate}% win rate`} />
          <StatCard label="Gross Profit" value={wins.reduce((s,t)=>s+t.pnl,0)} color="green" delay={70} icon="↑" sub={`${wins.length} winners`} />
          <StatCard label="Gross Loss" value={Math.abs(losses.reduce((s,t)=>s+t.pnl,0))} color="red" delay={140} icon="↓" sub={`${losses.length} losers`} />
          <StatCard label="Deployed" value={Math.round(totalInv)} color="gold" delay={210} icon="◎" sub={`${trades.length} positions`} />
          <StatCard label="Open Capital" value={Math.round(openT.reduce((s,t)=>s+t.buyQty*t.buyPrice,0))} color="purple" delay={280} icon="◉" sub={`${openT.length} live`} />
        </div>

        {/* SPARKLINE */}
        {closed.length > 0 && (
          <div style={{ background:"#FFFFFF", border:"1px solid #E2E8F0", borderRadius:16, padding:"20px 24px", marginBottom:20, boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <span style={{ color:"#64748B", fontSize:10, fontWeight:700, letterSpacing:2.5, textTransform:"uppercase", fontFamily:"'Space Mono',monospace" }}>Closed Trade Performance</span>
              <span style={{ color:"#CBD5E1", fontSize:10, fontFamily:"'Space Mono',monospace" }}>{closed.length} trades</span>
            </div>
            <div style={{ display:"flex", gap:6, alignItems:"flex-end", height:60 }}>
              {closed.map(t => {
                const h = Math.max(4, Math.round((Math.abs(t.pnl)/maxPnl)*52));
                return (
                  <div key={t.id} title={`${t.stock}: ${t.pnl>0?"+":""}₹${t.pnl}`} style={{ flex:1, minWidth:16, height:h, background: t.pnl>0 ? "linear-gradient(180deg,#22C55E,#86EFAC)" : "linear-gradient(180deg,#EF4444,#FCA5A5)", borderRadius:"4px 4px 2px 2px", cursor:"default", transition:"opacity 0.2s" }}
                    onMouseEnter={e=>e.currentTarget.style.opacity="0.75"}
                    onMouseLeave={e=>e.currentTarget.style.opacity="1"}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* TABLE */}
        <div style={{ background:"#FFFFFF", border:"1px solid #E2E8F0", borderRadius:18, overflow:"hidden", boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>

          {/* Filter bar */}
          <div style={{ padding:"14px 24px", borderBottom:"1px solid #F1F5F9", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10, background:"#FAFBFF" }}>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {months.map(m => (
                <button key={m} onClick={() => setFMonth(m)} style={{ background: fMonth===m ? "#EEF2FF" : "transparent", color: fMonth===m ? "#4F46E5" : "#94A3B8", border:`1px solid ${fMonth===m?"#C7D2FE":"#E2E8F0"}`, borderRadius:20, padding:"4px 13px", fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"'Space Mono',monospace", transition:"all 0.2s" }}>{m}</button>
              ))}
            </div>
            <div style={{ display:"flex", background:"#F1F5F9", border:"1px solid #E2E8F0", borderRadius:10, overflow:"hidden" }}>
              {[["all","All"],["win","Wins"],["loss","Losses"],["open","Live"]].map(([v,l]) => (
                <button key={v} onClick={() => setFStatus(v)} style={{ background: fStatus===v ? "#FFFFFF" : "transparent", color: fStatus===v ? "#0F172A" : "#94A3B8", border:"none", padding:"6px 14px", fontSize:11, fontWeight:700, cursor:"pointer", fontFamily:"'Space Mono',monospace", transition:"all 0.15s", boxShadow: fStatus===v ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>{l}</button>
              ))}
            </div>
          </div>

          {/* Col headers */}
          <div style={{ display:"grid", gridTemplateColumns:"2.4fr 1.2fr 1.2fr 1.1fr 0.9fr 0.8fr auto", padding:"0 24px", borderBottom:"1px solid #F1F5F9", background:"#FAFBFF" }}>
            {[["Position",""],["Buy",""],["Sell",""],["P&L","pnl"],["Invested","inv"],["Status",""]].map(([h,k]) => (
              <div key={h} onClick={() => k && setSort(k)}
                style={{ padding:"10px 10px 10px 0", color: sort===k?"#4F46E5":"#94A3B8", fontSize:10, fontWeight:700, letterSpacing:2, textTransform:"uppercase", fontFamily:"'Space Mono',monospace", cursor:k?"pointer":"default", userSelect:"none", transition:"color 0.2s" }}
              >{h}{sort===k?" ↓":""}</div>
            ))}
            <div />
          </div>

          {/* Rows */}
          <div>
            {filtered.length === 0
              ? <div style={{ padding:60, textAlign:"center", color:"#CBD5E1", fontFamily:"'Space Mono',monospace", fontSize:13 }}>No positions match current filters.</div>
              : filtered.map((t,i) => (
                <TradeRow key={t.id} trade={t} idx={i}
                  onEdit={tr => { setEdit(tr); setModal(true); }}
                  onDelete={id => setTrades(ts => ts.filter(t=>t.id!==id))}
                />
              ))
            }
          </div>

          {/* Footer */}
          <div style={{ padding:"12px 24px", borderTop:"1px solid #F1F5F9", display:"flex", justifyContent:"space-between", alignItems:"center", background:"#FAFBFF" }}>
            <span style={{ color:"#CBD5E1", fontSize:11, fontFamily:"'Space Mono',monospace" }}>{filtered.length} position{filtered.length!==1?"s":""}</span>
            <span style={{ color:"#64748B", fontSize:11, fontFamily:"'Space Mono',monospace" }}>
              Filtered P&L:{" "}
              <span style={{ fontWeight:700, color: filteredPnl>=0?"#0F7B3E":"#B91C1C" }}>
                {filteredPnl>=0?"+":"−"}₹{Math.abs(filteredPnl).toLocaleString("en-IN")}
              </span>
            </span>
          </div>
        </div>
      </div>

      {modal && (
        <Modal
          onClose={() => { setModal(false); setEdit(null); }}
          onSave={t => { if(t.id) setTrades(ts=>ts.map(x=>x.id===t.id?t:x)); else setTrades(ts=>[...ts,{...t,id:Date.now()}]); }}
          editTrade={edit}
        />
      )}
    </div>
  );
}
