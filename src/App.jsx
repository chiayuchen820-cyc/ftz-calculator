import React, { useState, useMemo } from 'react';
import {
  Settings, ChevronDown, ChevronUp,
  Download, ExternalLink, AlertCircle, Info,
  Mail, Linkedin,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

// ─── Regulatory defaults ──────────────────────────────────────────────────────
const DEFAULT_REG = {
  mpfRate:        0.3464,
  mpfMin:         33.58,
  mpfMax:         651.50,
  weeklyEntryCap: 52,
  weeksPerYear:   52,
};

const INIT = {
  f1: '', f2: '', f3: '', f4: '',
  f5: '', f6: '', f7: '', f8: '',
  f9: '', f10: '', f11: '', f12: '',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const num = (v) => parseFloat(String(v).replace(/[^0-9.-]/g, '')) || 0;

const usd = (v) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(v ?? 0);

const axisK = (v) =>
  v >= 1_000_000 ? `$${(v / 1_000_000).toFixed(1)}M`
  : v >= 1_000   ? `$${(v / 1_000).toFixed(0)}k`
  : `$${Math.round(v)}`;

const allBlank = (inp) => Object.values(inp).every(v => !v || v === '');

// ─── Core computation ─────────────────────────────────────────────────────────
function compute(reg, inp) {
  const { mpfMax, weeklyEntryCap } = reg;
  const entries   = num(inp.f1);
  const importVal = num(inp.f2);
  const duties    = num(inp.f3);
  const impRate   = num(inp.f4) / 100;
  const finRate   = num(inp.f5) / 100;
  const broker    = num(inp.f6);
  const mpfTotal  = num(inp.f7);
  const turns     = num(inp.f8);
  const forInv    = num(inp.f9);
  const reexp     = num(inp.f10);
  const scrap     = num(inp.f11) / 100;
  const interest  = num(inp.f12) / 100;

  const f13 = duties * interest;
  const f14 = turns > 0 ? (forInv / turns) * impRate * interest : 0;
  const f15 = importVal * Math.max(impRate - finRate, 0);
  const f16 = reexp * impRate;
  const f17 = importVal * scrap * impRate;
  const f18 = weeklyEntryCap * mpfMax;
  const f19 = mpfTotal - f18;
  const f20 = entries * broker;
  const f21 = weeklyEntryCap * broker;
  const f22 = f20 - f21;
  const f23 = f19 + f22;
  const f24 = f13 + f15 + f16 + f17 + f23;
  const f25 = f14 + f15 + f16 + f17 + f23;

  return {
    f13, f14, f15, f16, f17, f18, f19, f20, f21, f22, f23, f24, f25,
    invertedOk: num(inp.f4) > num(inp.f5) && num(inp.f4) > 0,
    mpfNeg: f19 < 0,
    entries, importVal, duties, impRate, broker, mpfTotal,
  };
}

// ─── Global styles ────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=Barlow:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy:       #1B2B4B;
    --navy-mid:   #243659;
    --navy-lt:    #2E4270;
    --gold:       #F5A623;
    --gold-dk:    #D4881A;
    --bg:         #E8E8E8;
    --bg-lt:      #F0F0F0;
    --surface:    #FFFFFF;
    --border:     #C8C8C8;
    --border-lt:  #DEDEDE;
    --text-pri:   #1B2B4B;
    --text-sec:   #2D3748;
    --text-muted: #546078;
    --green:      #1A6B3A;
    --red:        #8B1A1A;
    --amber:      #7A4F08;
    --cond: 'Barlow Condensed', sans-serif;
    --sans: 'Barlow', sans-serif;
  }

  body { background: var(--bg); font-family: var(--sans); color: var(--text-pri); min-height: 100vh; }

  .hex-bg {
    position: relative;
    overflow: hidden;
  }
  .hex-bg::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='92' viewBox='0 0 80 92'%3E%3Cpolygon points='40,2 78,23 78,69 40,90 2,69 2,23' fill='none' stroke='%23ffffff' stroke-width='1' stroke-opacity='0.06'/%3E%3C/svg%3E");
    background-size: 80px 92px;
    pointer-events: none;
    z-index: 0;
  }
  .hex-bg > * { position: relative; z-index: 1; }

  .hex-bg-lt::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='92' viewBox='0 0 80 92'%3E%3Cpolygon points='40,2 78,23 78,69 40,90 2,69 2,23' fill='none' stroke='%231B2B4B' stroke-width='1' stroke-opacity='0.05'/%3E%3C/svg%3E");
    background-size: 80px 92px;
    pointer-events: none;
    z-index: 0;
  }

  .sec-header {
    background: var(--navy);
    color: #fff;
    font-family: var(--cond);
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-left: 4px solid var(--gold);
  }
  .sec-header.gold   { background: var(--gold); color: var(--navy); border-left-color: var(--navy); }
  .sec-header.mid    { background: var(--navy-mid); border-left-color: var(--gold); }
  .sec-header.green  { background: var(--green); border-left-color: var(--gold); }

  .field-input {
    width: 100%;
    background: var(--bg-lt);
    border: 1px solid var(--border);
    border-top: 2px solid var(--border);
    padding: 10px 12px;
    font-family: var(--sans);
    font-size: 16px;
    color: var(--text-pri);
    outline: none;
    transition: border-color 0.15s, background 0.15s;
    -moz-appearance: textfield;
  }
  .field-input::-webkit-outer-spin-button,
  .field-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .field-input:focus {
    border-top-color: var(--gold);
    border-color: var(--navy-lt);
    background: #fff;
    box-shadow: 0 2px 8px rgba(27,43,75,0.08);
  }
  .field-input::placeholder { color: var(--text-muted); font-size: 15px; }

  .prefix-wrap { position: relative; }
  .prefix-wrap .sym { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 16px; color: var(--text-muted); pointer-events: none; }
  .prefix-wrap .field-input { padding-left: 26px; }
  .suffix-wrap { position: relative; }
  .suffix-wrap .sym { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; color: var(--text-muted); pointer-events: none; }

  .field-label { font-family: var(--cond); font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-sec); display: flex; align-items: center; gap: 8px; }
  .field-num { background: var(--navy); color: var(--gold); font-family: var(--cond); font-size: 12px; font-weight: 700; padding: 2px 7px; letter-spacing: 0.06em; flex-shrink: 0; }
  .field-num-out { border: 1px solid var(--border); color: var(--text-muted); font-family: var(--cond); font-size: 12px; font-weight: 600; padding: 2px 7px; letter-spacing: 0.06em; flex-shrink: 0; }

  .result-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 11px 16px; border-bottom: 1px solid var(--border-lt); transition: background 0.1s; }
  .result-row:last-child { border-bottom: none; }
  .result-row:hover { background: var(--bg-lt); }

  .result-val { font-family: var(--cond); font-size: 17px; font-weight: 700; letter-spacing: 0.02em; flex-shrink: 0; white-space: nowrap; }
  .result-val.pos   { color: var(--green); }
  .result-val.neg   { color: var(--red); }
  .result-val.muted { color: var(--text-muted); }
  .result-val.amber { color: var(--amber); }

  .hero-num { font-family: var(--cond); font-size: 42px; font-weight: 800; letter-spacing: -0.01em; line-height: 1; }

  .btn-gold { display: inline-flex; align-items: center; gap: 6px; padding: 10px 20px; background: var(--gold); color: var(--navy); border: none; cursor: pointer; font-family: var(--cond); font-size: 13px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; transition: background 0.15s; }
  .btn-gold:hover { background: var(--gold-dk); }

  .coll-btn { width: 100%; background: none; border: none; cursor: pointer; text-align: left; padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; transition: background 0.1s; }
  .coll-btn:hover { background: var(--bg-lt); }

  .banner-warn { background: #FFF8EC; border-left: 3px solid var(--gold); padding: 9px 14px; font-family: var(--sans); font-size: 13px; color: var(--amber); display: flex; gap: 8px; align-items: flex-start; }
  .banner-info { background: #EEF2FF; border-left: 3px solid #6366F1; padding: 9px 14px; font-family: var(--sans); font-size: 13px; color: #3730A3; display: flex; gap: 8px; align-items: flex-start; }

  .hint { font-family: var(--sans); font-size: 12px; color: var(--text-muted); margin-top: 4px; }
  .card { background: var(--surface); border: 1px solid var(--border); overflow: hidden; }

  .status-strip { background: var(--navy); border-bottom: 3px solid var(--gold); display: flex; overflow: hidden; }
  .status-cell { flex: 1; padding: 11px 16px; border-right: 1px solid var(--navy-lt); }
  .status-cell:last-child { border-right: none; }
  .status-cell.hl-gold { background: var(--gold); }
  .status-cell.hl-green { background: var(--green); }
  .status-label { font-family: var(--cond); font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(255,255,255,0.55); margin-bottom: 3px; }
  .status-cell.hl-gold .status-label { color: rgba(27,43,75,0.65); }
  .status-cell.hl-green .status-label { color: rgba(255,255,255,0.65); }
  .status-value { font-family: var(--cond); font-size: 17px; font-weight: 700; color: #fff; letter-spacing: 0.02em; }
  .status-cell.hl-gold .status-value { color: var(--navy); }
  .status-cell.hl-green .status-value { color: #fff; }

  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--navy-lt); }

  @media print {
    body * { visibility: hidden; }
    #results-dashboard, #results-dashboard * { visibility: visible; }
    #results-dashboard { position: absolute; top: 0; left: 0; width: 100%; }
    #print-header { display: block !important; margin-bottom: 24px; }
  }
`;

// ─── FInput ───────────────────────────────────────────────────────────────────
function FInput({ label, fieldNum, value, onChange, isDollar, isPct, isInt, hint }) {
  const [focused, setFocused] = useState(false);
  const display = (() => {
    if (focused || !value) return value ?? '';
    if (isDollar) {
      const n = parseFloat(String(value).replace(/,/g, ''));
      if (isNaN(n)) return value;
      return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    }
    return String(value);
  })();
  const handleChange = (e) => {
    let v = e.target.value;
    if (isInt) v = v.replace(/[^0-9]/g, '');
    else { v = v.replace(/[^0-9.]/g, ''); const pts = v.split('.'); if (pts.length > 2) v = pts[0] + '.' + pts.slice(1).join(''); }
    onChange(v);
  };
  const inputEl = (
    <input type="text" inputMode={isInt ? 'numeric' : 'decimal'} value={display}
      onChange={handleChange}
      onFocus={(e) => { setFocused(true); setTimeout(() => e.target.select(), 0); }}
      onBlur={() => setFocused(false)}
      placeholder={isDollar ? '0.00' : isPct ? '0.00' : '0'}
      className="field-input" />
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div className="field-label">
        {fieldNum && <span className="field-num">F{fieldNum}</span>}
        {label}
      </div>
      {isDollar ? <div className="prefix-wrap"><span className="sym">$</span>{inputEl}</div>
       : isPct   ? <div className="suffix-wrap">{inputEl}<span className="sym">%</span></div>
       : inputEl}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

// ─── RegInput ─────────────────────────────────────────────────────────────────
function RegInput({ label, value, onChange, isDollar, isPct, hint }) {
  const inputEl = (
    <input type="number" value={value} onChange={(e) => onChange(e.target.value)}
      step={isPct ? '0.0001' : isDollar ? '0.01' : '1'} min="0"
      className="field-input" style={isDollar ? { paddingLeft: 26 } : {}} />
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div className="field-label">{label}</div>
      {isDollar ? <div className="prefix-wrap"><span className="sym">$</span>{inputEl}</div>
       : isPct   ? <div className="suffix-wrap">{inputEl}<span className="sym">%</span></div>
       : inputEl}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

// ─── RRow ─────────────────────────────────────────────────────────────────────
function RRow({ label, fieldNum, value, note, gray = false, colorOverride }) {
  let cls = value >= 0 ? 'pos' : 'neg';
  if (gray) cls = 'muted';
  else if (colorOverride) cls = colorOverride;
  return (
    <div className="result-row">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {fieldNum && <span className="field-num-out">F{fieldNum}</span>}
          <span style={{ fontFamily: 'var(--cond)', fontSize: 16, fontWeight: 600, color: 'var(--text-pri)', letterSpacing: '0.03em' }}>{label}</span>
        </div>
        {note && <p style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--text-muted)', marginTop: 3, marginLeft: fieldNum ? 40 : 0, lineHeight: 1.5 }}>{note}</p>}
      </div>
      <span className={`result-val ${cls}`}>{usd(value)}</span>
    </div>
  );
}

// ─── InputCard ────────────────────────────────────────────────────────────────
function InputCard({ title, sectionCode, headerVariant = '', children }) {
  return (
    <div className="card">
      <div className={`sec-header ${headerVariant}`}>
        <span style={{ opacity: 0.55, fontSize: 11, fontWeight: 400 }}>{sectionCode}</span>
        <span>{title}</span>
      </div>
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
}

// ─── Chart tooltip ────────────────────────────────────────────────────────────
function CTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '10px 14px', fontFamily: 'var(--sans)', fontSize: 13 }}>
      <p style={{ fontFamily: 'var(--cond)', fontWeight: 700, fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--navy)', marginBottom: 8 }}>{label}</p>
      {payload.map((p) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0' }}>
          <span style={{ width: 10, height: 10, background: p.fill, flexShrink: 0, display: 'inline-block' }} />
          <span style={{ color: 'var(--text-muted)' }}>{p.name}:</span>
          <span style={{ fontWeight: 600, color: 'var(--navy)' }}>{usd(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [regOpen, setRegOpen] = useState(false);
  const [reg, setReg] = useState(DEFAULT_REG);
  const [inp, setInp] = useState(INIT);

  const setR = (k) => (v) => setReg((p) => ({ ...p, [k]: parseFloat(v) || 0 }));
  const setI = (k) => (v) => setInp((p) => ({ ...p, [k]: v }));

  const c = useMemo(() => compute(reg, inp), [reg, inp]);
  const empty = useMemo(() => allBlank(inp), [inp]);

  const chartData = useMemo(() => [
    { name: 'MPF',    'Without FTZ': Math.max(Math.round(c.mpfTotal), 0), 'With FTZ': Math.max(Math.round(c.f18), 0) },
    { name: 'Broker', 'Without FTZ': Math.max(Math.round(c.f20), 0),     'With FTZ': Math.max(Math.round(c.f21), 0) },
    { name: 'Duties', 'Without FTZ': Math.max(Math.round(c.duties), 0),  'With FTZ': Math.max(Math.round(c.duties - c.f15), 0) },
    { name: 'Carry',  'Without FTZ': Math.max(Math.round(c.f13), 0),     'With FTZ': Math.max(Math.round(c.f14), 0) },
  ], [c]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* Header */}
      <header className="hex-bg" style={{ background: 'var(--navy)', borderBottom: '3px solid var(--gold)', position: 'sticky', top: 0, zIndex: 30 }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width="38" height="44" viewBox="0 0 40 46" style={{ flexShrink: 0 }}>
              <polygon points="20,2 38,12 38,34 20,44 2,34 2,12" fill="var(--gold)" />
              <text x="20" y="29" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontWeight="800" fontSize="13" fill="var(--navy)" letterSpacing="0.5">FTZ</text>
            </svg>
            <div>
              <div style={{ fontFamily: 'var(--cond)', fontWeight: 800, fontSize: 20, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#fff', lineHeight: 1 }}>Savings Calculator</div>
              <div style={{ fontFamily: 'var(--cond)', fontSize: 12, color: 'var(--gold)', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 4, fontWeight: 600 }}>Foreign Trade Zone · Cost-Benefit Analysis</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontFamily: 'var(--cond)', fontSize: 13, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>ChiaYu Chen</span>
            <a href="mailto:chiayu.chen820@gmail.com" style={{ color: 'rgba(255,255,255,0.55)' }}><Mail size={15} /></a>
            <a href="https://linkedin.com/in/chiayu-chen-05b1bb363" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.55)' }}><Linkedin size={15} /></a>
            <button className="btn-gold" onClick={() => {
              const style = document.createElement('style');
              style.id = 'print-styles';
              style.innerHTML = `@media print { body * { visibility: hidden; } #results-dashboard, #results-dashboard * { visibility: visible; } #results-dashboard { position: absolute; top: 0; left: 0; width: 100%; } #print-header { display: block !important; margin-bottom: 24px; } }`;
              document.head.appendChild(style);
              setTimeout(() => { window.print(); window.onafterprint = () => { const el = document.getElementById('print-styles'); if (el) el.remove(); }; }, 100);
            }}>
              <Download size={14} />Export Summary
            </button>
          </div>
        </div>
      </header>

      {/* Status strip */}
      <div className="status-strip">
        {[
          { label: 'Entries / Year', value: inp.f1 ? Number(inp.f1).toLocaleString() : '—' },
          { label: 'Import Value',   value: inp.f2 ? usd(num(inp.f2)) : '—' },
          { label: 'Duties Paid',    value: inp.f3 ? usd(num(inp.f3)) : '—' },
          { label: 'Year 1 Savings', value: !empty ? usd(c.f24) : '—', cls: 'hl-gold' },
          { label: 'Annual Savings', value: !empty ? usd(c.f25) : '—', cls: 'hl-green' },
        ].map((item, i) => (
          <div key={i} className={`status-cell${item.cls ? ' ' + item.cls : ''}`}>
            <div className="status-label">{item.label}</div>
            <div className="status-value">{item.value}</div>
          </div>
        ))}
      </div>

      <main style={{ maxWidth: 1320, margin: '0 auto', padding: '24px', display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>

        {/* LEFT */}
        <div style={{ flex: '0 0 420px', minWidth: 320, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Reg settings */}
          <div className="card">
            <button className="coll-btn" onClick={() => setRegOpen(o => !o)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Settings size={15} style={{ color: 'var(--text-muted)' }} />
                <div>
                  <div style={{ fontFamily: 'var(--cond)', fontSize: 15, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--navy)' }}>Regulatory Settings</div>
                  <div style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>CBP fee schedule — override when updated</div>
                </div>
              </div>
              {regOpen ? <ChevronUp size={15} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={15} style={{ color: 'var(--text-muted)' }} />}
            </button>
            {regOpen && (
              <div style={{ borderTop: '1px solid var(--border-lt)', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <RegInput label="MPF Ad Valorem Rate" value={reg.mpfRate} onChange={setR('mpfRate')} isPct hint="Default: 0.3464%" />
                  <RegInput label="MPF Minimum Fee" value={reg.mpfMin} onChange={setR('mpfMin')} isDollar hint="Default: $33.58" />
                  <RegInput label="MPF Maximum Fee" value={reg.mpfMax} onChange={setR('mpfMax')} isDollar hint="Default: $651.50" />
                  <RegInput label="FTZ Weekly Entry Cap" value={reg.weeklyEntryCap} onChange={setR('weeklyEntryCap')} hint="Default: 52/yr" />
                </div>
                <RegInput label="Weeks Per Year" value={reg.weeksPerYear} onChange={setR('weeksPerYear')} hint="Default: 52" />
                <a href="https://www.cbp.gov/trade/automated/cargo-systems/cargo-utility-tables-and-user-fees" target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: 'var(--cond)', fontSize: 13, fontWeight: 600, color: 'var(--navy-lt)', textDecoration: 'none', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 4 }}>
                  <ExternalLink size={12} />Check Latest CBP User Fee Adjustments
                </a>
              </div>
            )}
          </div>

          <InputCard title="Import Volume" sectionCode="SEC · 01">
            <FInput label="Customs Entries Filed Annually" fieldNum="1" value={inp.f1} onChange={setI('f1')} isInt hint="Total formal CBP entries per calendar year" />
            <FInput label="Annual Value of Imports" fieldNum="2" value={inp.f2} onChange={setI('f2')} isDollar hint="Total CIF declared value of all imported merchandise" />
            <FInput label="Annual Duties Paid" fieldNum="3" value={inp.f3} onChange={setI('f3')} isDollar hint="From broker statements or accounting records" />
          </InputCard>

          <InputCard title="Duty Rates" sectionCode="SEC · 02" headerVariant="mid">
            <FInput label="Avg. Ad Valorem Rate — Imported Merchandise" fieldNum="4" value={inp.f4} onChange={setI('f4')} isPct hint="Weighted avg. HTS rate on imported parts/components" />
            <FInput label="Avg. Ad Valorem Rate — Finished Products" fieldNum="5" value={inp.f5} onChange={setI('f5')} isPct hint="Enables inverted tariff savings when lower than F4" />
          </InputCard>

          <InputCard title="Entry &amp; MPF Costs" sectionCode="SEC · 03" headerVariant="mid">
            <FInput label="Avg. Broker Fee Per Entry" fieldNum="6" value={inp.f6} onChange={setI('f6')} isDollar hint="Customs broker charge per individual CBP entry filing" />
            <FInput label="Total Annual MPF Paid" fieldNum="7" value={inp.f7} onChange={setI('f7')} isDollar hint="Sum of all MPF across all entries — from CF-7501 or broker invoices" />
          </InputCard>

          <InputCard title="Inventory &amp; Other" sectionCode="SEC · 04" headerVariant="mid">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FInput label="Annual Inventory Turns" fieldNum="8" value={inp.f8} onChange={setI('f8')} isInt hint="Times inventory turns per year" />
              <FInput label="Avg. Foreign Inventory" fieldNum="9" value={inp.f9} onChange={setI('f9')} isDollar hint="Avg. book value of imported goods in FTZ" />
            </div>
            <FInput label="Annual Value of Re-exports" fieldNum="10" value={inp.f10} onChange={setI('f10')} isDollar hint="Goods exported without entering U.S. commerce" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FInput label="Scrapped Merchandise %" fieldNum="11" value={inp.f11} onChange={setI('f11')} isPct hint="Scrap/waste from production" />
              <FInput label="Interest / WACC" fieldNum="12" value={inp.f12} onChange={setI('f12')} isPct hint="Cost of capital" />
            </div>
          </InputCard>
        </div>

        {/* RIGHT */}
        <div id="results-dashboard" style={{ flex: 1, minWidth: 320, display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 24 }}>

          <div id="print-header" style={{ display: 'none', fontFamily: 'var(--cond)', border: '2px solid var(--navy)', padding: '16px 20px' }}>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--navy)', marginBottom: 8 }}>FTZ Savings Analysis</div>
            <div style={{ fontSize: 13, lineHeight: 2, color: 'var(--text-sec)' }}>
              <div>Prepared by: ChiaYu Chen</div>
              <div>Email: chiayu.chen820@gmail.com</div>
              <div>Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
          </div>

          {empty ? (
            <div className="hex-bg card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 40px', textAlign: 'center', gap: 14, background: 'var(--navy)', border: 'none' }}>
              <svg width="54" height="62" viewBox="0 0 54 62">
                <polygon points="27,3 52,17 52,45 27,59 2,45 2,17" fill="none" stroke="var(--gold)" strokeWidth="2" strokeOpacity="0.35" />
                <polygon points="27,11 45,21 45,41 27,51 9,41 9,21" fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeOpacity="0.15" />
              </svg>
              <div style={{ fontFamily: 'var(--cond)', fontSize: 18, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.65)' }}>Awaiting Input</div>
              <div style={{ fontFamily: 'var(--sans)', fontSize: 15, color: 'rgba(255,255,255,0.45)', maxWidth: 260, lineHeight: 1.6 }}>Enter your import data to calculate estimated FTZ savings.</div>
              <div style={{ fontFamily: 'var(--cond)', fontSize: 12, color: 'var(--gold)', letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.6 }}>Fields F1 – F12 · Real-Time Computation</div>
            </div>
          ) : (
            <>
              {/* Hero */}
              <div className="hex-bg" style={{ background: 'var(--navy)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <div style={{ padding: '24px 20px 20px', borderRight: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ fontFamily: 'var(--cond)', fontSize: 12, letterSpacing: '0.2em', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 10 }}>F24 · First Year Savings</div>
                    <div className="hero-num" style={{ color: c.f24 >= 0 ? 'var(--gold)' : '#F87171' }}>{c.f24 >= 0 ? '+' : ''}{usd(c.f24)}</div>
                    <div style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 6 }}>Includes deferred duty benefit</div>
                  </div>
                  <div style={{ padding: '24px 20px 20px' }}>
                    <div style={{ fontFamily: 'var(--cond)', fontSize: 12, letterSpacing: '0.2em', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 10 }}>F25 · Ongoing Annual</div>
                    <div className="hero-num" style={{ color: c.f25 >= 0 ? '#5EE896' : '#F87171' }}>{c.f25 >= 0 ? '+' : ''}{usd(c.f25)}</div>
                    <div style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 6 }}>After first year (ongoing)</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)' }}>
                  {[
                    { label: 'Weekly Entry Sav.', value: usd(c.f23) },
                    { label: 'FTZ MPF / Year',    value: usd(c.f18) },
                    { label: 'Inverted Tariff',   value: usd(c.f15) },
                  ].map((item, i) => (
                    <div key={i} style={{ padding: '12px 16px', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                      <div style={{ fontFamily: 'var(--cond)', fontSize: 11, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', marginBottom: 4 }}>{item.label}</div>
                      <div style={{ fontFamily: 'var(--cond)', fontSize: 17, fontWeight: 700, color: '#fff' }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Duty Advantages */}
              <div className="card">
                <div className="sec-header">Duty Advantages</div>
                <RRow label="Deferred Duties" fieldNum="13" value={c.f13} note="First year only — cost of capital on deferred payments" />
                <RRow label="Cost of Capital" fieldNum="14" value={c.f14} note="Ongoing benefit from deferring duties on FTZ inventory" />
                <RRow label="Duty Reduction — Inverted Tariff" fieldNum="15" value={c.f15} note="Applies when imported part duty rate exceeds finished goods rate" />
                {!c.invertedOk && (num(inp.f4) > 0 || num(inp.f5) > 0) && (
                  <div className="banner-info"><Info size={13} style={{ flexShrink: 0, marginTop: 1 }} /><span>Inverted tariff savings require part duty rate &gt; finished product duty rate</span></div>
                )}
              </div>

              {/* Duty Elimination */}
              <div className="card">
                <div className="sec-header green">Duty Elimination</div>
                <RRow label="Re-exports" fieldNum="16" value={c.f16} note="Duties eliminated on goods re-exported without entering U.S. commerce" />
                <RRow label="Scrap" fieldNum="17" value={c.f17} note="Duties eliminated on merchandise that becomes scrap in production" />
              </div>

              {/* Weekly Entry */}
              <div className="card">
                <div className="sec-header mid">Weekly Entry Advantages</div>
                <RRow label="Est. Annual MPF with FTZ Weekly Entry" fieldNum="18" value={c.f18} gray />
                <RRow label="MPF Savings Opportunity" fieldNum="19" value={c.f19} colorOverride={c.f19 >= 0 ? 'pos' : 'amber'} />
                {c.mpfNeg && (
                  <div className="banner-warn"><AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} /><span>FTZ weekly entry may not reduce MPF for this import volume</span></div>
                )}
                <RRow label="Annual Broker Entry Fees (Current)" fieldNum="20" value={c.f20} gray note="Auto-calculated from inputs" />
                <RRow label="Est. Broker Fees with FTZ Weekly Entry" fieldNum="21" value={c.f21} gray />
                <RRow label="Broker Entry Fee Savings" fieldNum="22" value={c.f22} />
                <RRow label="Total Weekly Entry Savings" fieldNum="23" value={c.f23} />
              </div>

              {/* Totals */}
              <div className="card">
                <div className="sec-header gold">Total Estimated Savings</div>
                <RRow label="First Year Savings" fieldNum="24" value={c.f24} />
                <RRow label="Savings Per Year (after first year)" fieldNum="25" value={c.f25} />
                <div style={{ height: 6 }} />
              </div>

              {/* Chart */}
              <div className="card">
                <div className="sec-header mid">
                  Cost Comparison
                  <span style={{ fontWeight: 400, opacity: 0.55, fontSize: 11 }}>WITHOUT FTZ VS. WITH FTZ</span>
                </div>
                <div style={{ padding: '16px' }}>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 4 }} barCategoryGap="30%">
                      <CartesianGrid strokeDasharray="2 3" stroke="#DEDEDE" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: 13, fontWeight: 600, fill: '#546078', letterSpacing: '0.06em' }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={axisK} tick={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: 13, fill: '#546078' }} axisLine={false} tickLine={false} width={58} />
                      <Tooltip content={<CTooltip />} />
                      <Legend wrapperStyle={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: 13, paddingTop: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }} iconType="square" iconSize={10} />
                      <Bar dataKey="Without FTZ" fill="#8B1A1A" radius={0} maxBarSize={32} />
                      <Bar dataKey="With FTZ" fill="#1B2B4B" radius={0} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Footnotes */}
              <div className="card" style={{ padding: '16px' }}>
                <div style={{ fontFamily: 'var(--cond)', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Footnotes</div>
                <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    'MPF is assessed at 0.3464% of merchandise value, min $33.58 / max $651.50 per entry.',
                    'Duty Reduction applies only when imported component rate exceeds finished goods rate (inverted tariff).',
                    'Broker savings are estimated based on the average broker fee per entry provided.',
                  ].map((text, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <span style={{ fontFamily: 'var(--cond)', fontSize: 12, fontWeight: 700, color: '#fff', background: 'var(--navy)', padding: '2px 7px', flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
                      <p style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{text}</p>
                    </li>
                  ))}
                </ol>
                <div style={{ borderTop: '1px solid var(--border-lt)', marginTop: 14, paddingTop: 12 }}>
                  <p style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>Estimates for illustrative purposes only. Consult a licensed customs broker or certified FTZ specialist before making operational decisions.</p>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer style={{ background: 'var(--navy)', borderTop: '3px solid var(--gold)', marginTop: 40 }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="20" height="23" viewBox="0 0 40 46"><polygon points="20,2 38,12 38,34 20,44 2,34 2,12" fill="var(--gold)" /></svg>
            <span style={{ fontFamily: 'var(--cond)', fontSize: 13, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>FTZ Savings Calculator · ChiaYu Chen</span>
          </div>
          <div style={{ display: 'flex', gap: 20, fontFamily: 'var(--cond)', fontSize: 13, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.06em' }}>
            <a href="mailto:chiayu.chen820@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }}>chiayu.chen820@gmail.com</a>
            <a href="https://linkedin.com/in/chiayu-chen-05b1bb363" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>LinkedIn</a>
          </div>
        </div>
      </footer>
    </>
  );
}
