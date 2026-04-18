import React, { useState, useMemo } from 'react';
import {
  Settings, ChevronDown, ChevronUp, TrendingDown,
  Download, ExternalLink, AlertCircle, Info, BarChart2,
  Package, FileText, Layers, Database, Mail, Linkedin,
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

  const entries  = num(inp.f1);
  const importVal = num(inp.f2);
  const duties   = num(inp.f3);
  const impRate  = num(inp.f4) / 100;
  const finRate  = num(inp.f5) / 100;
  const broker   = num(inp.f6);
  const mpfTotal = num(inp.f7);
  const turns    = num(inp.f8);
  const forInv   = num(inp.f9);
  const reexp    = num(inp.f10);
  const scrap    = num(inp.f11) / 100;
  const interest = num(inp.f12) / 100;

  // Duty Advantages
  const f13 = duties * interest;                                          // Deferred Duties (yr 1)
  const f14 = turns > 0 ? (forInv / turns) * impRate * interest : 0;    // Cost of Capital (ongoing)
  const f15 = importVal * Math.max(impRate - finRate, 0);                // Inverted Tariff

  // Duty Elimination
  const f16 = reexp * impRate;                                           // Re-exports
  const f17 = importVal * scrap * impRate;                               // Scrap

  // Weekly Entry Advantages
  const f18 = weeklyEntryCap * mpfMax;                                   // FTZ Annual MPF
  const f19 = mpfTotal - f18;                                            // MPF Savings
  const f20 = entries * broker;                                          // Current Broker Fees
  const f21 = weeklyEntryCap * broker;                                   // FTZ Broker Fees
  const f22 = f20 - f21;                                                 // Broker Savings
  const f23 = f19 + f22;                                                 // Total Weekly Entry Savings

  // Totals
  const f24 = f13 + f15 + f16 + f17 + f23;  // First Year
  const f25 = f14 + f15 + f16 + f17 + f23;  // Ongoing Annual

  return {
    f13, f14, f15, f16, f17, f18, f19, f20, f21, f22, f23, f24, f25,
    invertedOk: num(inp.f4) > num(inp.f5) && num(inp.f4) > 0,
    mpfNeg: f19 < 0,
    entries, importVal, duties, impRate, broker, mpfTotal,
  };
}

// ─── FormattedInput: text input with on-blur $ formatting ────────────────────
function FInput({ label, fieldNum, value, onChange, isDollar, isPct, isInt, hint }) {
  const [focused, setFocused] = useState(false);

  const display = (() => {
    if (focused || !value) return value ?? '';
    if (isDollar) {
      const n = parseFloat(String(value).replace(/,/g, ''));
      if (isNaN(n)) return value;
      return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2, maximumFractionDigits: 2,
      }).format(n);
    }
    return String(value);
  })();

  const handleChange = (e) => {
    let v = e.target.value;
    if (isInt) {
      v = v.replace(/[^0-9]/g, '');
    } else {
      v = v.replace(/[^0-9.]/g, '');
      const pts = v.split('.');
      if (pts.length > 2) v = pts[0] + '.' + pts.slice(1).join('');
    }
    onChange(v);
  };

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        {fieldNum && (
          <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded text-[10px] font-bold bg-indigo-50 text-indigo-500 border border-indigo-100 flex-shrink-0 select-none">
            {fieldNum}
          </span>
        )}
        <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide leading-tight">
          {label}
        </label>
      </div>
      <div className="relative">
        {isDollar && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm pointer-events-none select-none">
            $
          </span>
        )}
        <input
          type="text"
          inputMode={isInt ? 'numeric' : 'decimal'}
          value={display}
          onChange={handleChange}
          onFocus={(e) => { setFocused(true); setTimeout(() => e.target.select(), 0); }}
          onBlur={() => setFocused(false)}
          placeholder={isDollar ? '0.00' : isPct ? '0.00' : '0'}
          className={[
            'w-full bg-zinc-50 border border-zinc-200 rounded-lg py-2.5 text-sm text-zinc-800',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white',
            'transition-all duration-150 placeholder:text-zinc-300',
            isDollar ? 'pl-7 pr-3' : isPct ? 'pl-3 pr-8' : 'pl-3 pr-3',
          ].join(' ')}
        />
        {isPct && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs pointer-events-none select-none">
            %
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-zinc-400 mt-1 leading-snug">{hint}</p>}
    </div>
  );
}

// ─── RegInput: simple number input for regulatory constants ───────────────────
function RegInput({ label, value, onChange, isDollar, isPct, hint }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wide mb-1.5">
        {label}
      </label>
      <div className="relative">
        {isDollar && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm pointer-events-none select-none">$</span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          step={isPct ? '0.0001' : isDollar ? '0.01' : '1'}
          min="0"
          className={[
            'w-full bg-zinc-50 border border-zinc-200 rounded-lg py-2 text-sm text-zinc-800',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:bg-white',
            'transition-all duration-150',
            isDollar ? 'pl-7 pr-3' : isPct ? 'pl-3 pr-8' : 'pl-3 pr-3',
          ].join(' ')}
        />
        {isPct && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs pointer-events-none select-none">%</span>
        )}
      </div>
      {hint && <p className="text-xs text-zinc-400 mt-1">{hint}</p>}
    </div>
  );
}

// ─── Result row ───────────────────────────────────────────────────────────────
function RRow({ label, fieldNum, value, note, green = true, gray = false, warn = false, fns = [] }) {
  const cls = gray ? 'text-zinc-400'
    : warn       ? 'text-amber-500'
    : green      ? 'text-green-600'
    :              'text-red-500';

  return (
    <div className="flex items-start justify-between gap-3 py-2.5 border-b border-zinc-100 last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 flex-wrap">
          {fieldNum && (
            <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded text-[10px] font-bold bg-zinc-100 text-zinc-400 flex-shrink-0 select-none">
              {fieldNum}
            </span>
          )}
          <p className="text-sm font-medium text-zinc-700">{label}</p>
          {fns.map((f) => (
            <sup key={f} className="text-[9px] text-indigo-400 font-bold ml-0.5">{f}</sup>
          ))}
        </div>
        {note && (
          <p className="text-[11px] text-zinc-400 mt-0.5 ml-6 leading-snug italic">{note}</p>
        )}
      </div>
      <span className={`text-sm font-bold tabular-nums flex-shrink-0 transition-all duration-300 ${cls}`}>
        {usd(value)}
      </span>
    </div>
  );
}

// ─── Results section label ────────────────────────────────────────────────────
function RSection({ title, accent, children }) {
  const styles = {
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    green:  'bg-green-50  border-green-200  text-green-700',
    blue:   'bg-blue-50   border-blue-200   text-blue-700',
    violet: 'bg-violet-50 border-violet-200 text-violet-700',
  };
  return (
    <div className="space-y-0">
      <div className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-widest mb-0 ${styles[accent] ?? styles.indigo}`}>
        {title}
      </div>
      <div className="bg-white rounded-b-xl border-x border-b border-zinc-200 px-4">
        {children}
      </div>
    </div>
  );
}

// ─── Chart tooltip ────────────────────────────────────────────────────────────
function CTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-zinc-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-zinc-700 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: p.fill }} />
          <span className="text-zinc-500">{p.name}:</span>
          <span className="font-semibold text-zinc-800">{usd(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Input section wrapper ────────────────────────────────────────────────────
function InputCard({ title, subtitle, icon: Icon, iconCls, children }) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-2.5">
        <div className={`p-1.5 rounded-lg ${iconCls}`}>
          <Icon size={15} />
        </div>
        <div>
          <h3 className="font-semibold text-zinc-800 text-sm">{title}</h3>
          {subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}
        </div>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [regOpen, setRegOpen] = useState(false);
  const [reg, setReg]         = useState(DEFAULT_REG);
  const [inp, setInp]         = useState(INIT);

  const setR = (k) => (v) => setReg((p) => ({ ...p, [k]: parseFloat(v) || 0 }));
  const setI = (k) => (v) => setInp((p) => ({ ...p, [k]: v }));

  const c = useMemo(() => compute(reg, inp), [reg, inp]);
  const empty = useMemo(() => allBlank(inp), [inp]);

  const chartData = useMemo(() => [
    {
      name: 'MPF Costs',
      'Without FTZ': Math.max(Math.round(c.mpfTotal), 0),
      'With FTZ':    Math.max(Math.round(c.f18), 0),
    },
    {
      name: 'Broker Fees',
      'Without FTZ': Math.max(Math.round(c.f20), 0),
      'With FTZ':    Math.max(Math.round(c.f21), 0),
    },
    {
      name: 'Duty Costs',
      'Without FTZ': Math.max(Math.round(c.duties), 0),
      'With FTZ':    Math.max(Math.round(c.duties - c.f15), 0),
    },
    {
      name: 'Carrying Costs',
      'Without FTZ': Math.max(Math.round(c.f13), 0),
      'With FTZ':    Math.max(Math.round(c.f14), 0),
    },
  ], [c]);

  return (
    <div className="min-h-screen bg-zinc-100 font-sans">

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-white border-b border-zinc-200 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
              <BarChart2 size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-zinc-900 leading-tight">
                FTZ Savings Calculator
              </h1>
              <p className="text-[11px] text-zinc-400 hidden sm:block">
                Foreign Trade Zone · Cost-Benefit Analysis
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden md:block">Built by ChiaYu Chen</span>
            <a
              href="mailto:chiayu.chen820@gmail.com"
              title="Email ChiaYu Chen"
              className="text-slate-400 hover:text-indigo-600 transition-colors"
            >
              <Mail size={16} />
            </a>
            <a
              href="https://linkedin.com/in/chiayu-chen-05b1bb363"
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn"
              className="text-slate-400 hover:text-indigo-600 transition-colors"
            >
              <Linkedin size={16} />
            </a>
            <button
              onClick={() => {
                const style = document.createElement('style');
                style.id = 'print-styles';
                style.innerHTML = `
                  @media print {
                    body * { visibility: hidden; }
                    #results-dashboard, #results-dashboard * { visibility: visible; }
                    #results-dashboard { position: absolute; top: 0; left: 0; width: 100%; }
                    #print-header { display: block !important; margin-bottom: 24px; }
                  }
                `;
                document.head.appendChild(style);
                setTimeout(() => {
                  window.print();
                  window.onafterprint = () => {
                    const el = document.getElementById('print-styles');
                    if (el) el.remove();
                  };
                }, 100);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Download size={14} />
              <span>Download Summary</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ════════════════════════════════════════════════════════
              LEFT COLUMN — Input Form (45%)
          ════════════════════════════════════════════════════════ */}
          <div className="w-full lg:w-[45%] space-y-4">

            {/* Regulatory Settings (collapsible) */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <button
                onClick={() => setRegOpen((o) => !o)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-600">
                    <Settings size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-800">Regulatory Settings</p>
                    <p className="text-xs text-zinc-400">CBP fee schedule — override when updated</p>
                  </div>
                </div>
                {regOpen
                  ? <ChevronUp size={16} className="text-zinc-400 flex-shrink-0" />
                  : <ChevronDown size={16} className="text-zinc-400 flex-shrink-0" />}
              </button>

              {regOpen && (
                <div className="border-t border-zinc-100 px-5 pt-4 pb-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <RegInput
                      label="MPF Ad Valorem Rate"
                      value={reg.mpfRate}
                      onChange={setR('mpfRate')}
                      isPct
                      hint="Default: 0.3464%"
                    />
                    <RegInput
                      label="MPF Minimum Fee"
                      value={reg.mpfMin}
                      onChange={setR('mpfMin')}
                      isDollar
                      hint="Default: $33.58"
                    />
                    <RegInput
                      label="MPF Maximum Fee"
                      value={reg.mpfMax}
                      onChange={setR('mpfMax')}
                      isDollar
                      hint="Default: $651.50"
                    />
                    <RegInput
                      label="FTZ Weekly Entry Cap"
                      value={reg.weeklyEntryCap}
                      onChange={setR('weeklyEntryCap')}
                      hint="Default: 52/yr"
                    />
                  </div>
                  <RegInput
                    label="Weeks Per Year"
                    value={reg.weeksPerYear}
                    onChange={setR('weeksPerYear')}
                    hint="Default: 52"
                  />
                  {/* Reference link — directly below MPF fields, 12px muted */}
                  <a
                    href="https://www.cbp.gov/trade/automated/cargo-systems/cargo-utility-tables-and-user-fees"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '12px' }}
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-indigo-500 transition-colors mt-1"
                  >
                    <ExternalLink size={11} className="flex-shrink-0" />
                    🔍 Check latest CBP User Fee Adjustments
                  </a>
                </div>
              )}
            </div>

            {/* Section 1: Import Volume (Fields 1–3) */}
            <InputCard
              title="Import Volume"
              subtitle="Annual entry count and declared values"
              icon={Package}
              iconCls="bg-blue-100 text-blue-600"
            >
              <FInput
                label="Number of Customs Entries Filed Annually"
                fieldNum="1"
                value={inp.f1}
                onChange={setI('f1')}
                isInt
                hint="Total formal CBP entries filed per calendar year"
              />
              <FInput
                label="Annual Value of Imports"
                fieldNum="2"
                value={inp.f2}
                onChange={setI('f2')}
                isDollar
                hint="Total CIF declared value of all imported merchandise"
              />
              <FInput
                label="Annual Duties Paid"
                fieldNum="3"
                value={inp.f3}
                onChange={setI('f3')}
                isDollar
                hint="Total customs duties paid annually — from broker statements or accounting records"
              />
            </InputCard>

            {/* Section 2: Duty Rates (Fields 4–5) */}
            <InputCard
              title="Duty Rates"
              subtitle="HTS ad valorem rates for tariff analysis"
              icon={FileText}
              iconCls="bg-green-100 text-green-600"
            >
              <FInput
                label="Avg. Ad Valorem Duty Rate on Imported Merchandise"
                fieldNum="4"
                value={inp.f4}
                onChange={setI('f4')}
                isPct
                hint="Weighted average HTS rate on imported parts/components"
              />
              <FInput
                label="Avg. Ad Valorem Duty Rate on Finished Products"
                fieldNum="5"
                value={inp.f5}
                onChange={setI('f5')}
                isPct
                hint="Weighted average HTS rate on finished/assembled goods — enables inverted tariff savings"
              />
            </InputCard>

            {/* Section 3: Entry & MPF Costs (Fields 6–7) */}
            <InputCard
              title="Entry & MPF Costs"
              subtitle="Broker fees and merchandise processing fees"
              icon={Layers}
              iconCls="bg-indigo-100 text-indigo-600"
            >
              <FInput
                label="Average Broker Fee Per Entry"
                fieldNum="6"
                value={inp.f6}
                onChange={setI('f6')}
                isDollar
                hint="Customs broker charge per individual CBP entry filing"
              />
              <FInput
                label="Total Annual Merchandise Processing Fees (MPF)"
                fieldNum="7"
                value={inp.f7}
                onChange={setI('f7')}
                isDollar
                hint="Sum of all MPF paid across all entries last year — from CF-7501 entries or broker invoices"
              />
            </InputCard>

            {/* Section 4: Inventory & Other (Fields 8–12) */}
            <InputCard
              title="Inventory & Other"
              subtitle="Turns, foreign stock, re-exports, scrap, and cost of capital"
              icon={Database}
              iconCls="bg-violet-100 text-violet-600"
            >
              <div className="grid grid-cols-2 gap-4">
                <FInput
                  label="Annual Inventory Turns"
                  fieldNum="8"
                  value={inp.f8}
                  onChange={setI('f8')}
                  isInt
                  hint="How many times inventory turns per year"
                />
                <FInput
                  label="Average Foreign Inventory"
                  fieldNum="9"
                  value={inp.f9}
                  onChange={setI('f9')}
                  isDollar
                  hint="Avg. book value of imported goods held in FTZ"
                />
              </div>
              <FInput
                label="Annual Value of Re-exports"
                fieldNum="10"
                value={inp.f10}
                onChange={setI('f10')}
                isDollar
                hint="Value of goods exported without entering U.S. commerce — no duties owed"
              />
              <div className="grid grid-cols-2 gap-4">
                <FInput
                  label="% of Scrapped Imported Merchandise"
                  fieldNum="11"
                  value={inp.f11}
                  onChange={setI('f11')}
                  isPct
                  hint="Scrap/waste arising from production"
                />
                <FInput
                  label="Interest Rate"
                  fieldNum="12"
                  value={inp.f12}
                  onChange={setI('f12')}
                  isPct
                  hint="Cost of capital / WACC"
                />
              </div>
            </InputCard>

          </div>{/* end left column */}

          {/* ════════════════════════════════════════════════════════
              RIGHT COLUMN — Results Dashboard (55%, sticky)
          ════════════════════════════════════════════════════════ */}
          <div id="results-dashboard" className="w-full lg:w-[55%] lg:sticky lg:top-[61px] lg:max-h-[calc(100vh-61px)] lg:overflow-y-auto space-y-4 pb-6">

            {/* ── Print header: hidden in normal view, shown on print via JS-injected CSS ── */}
            <div id="print-header" style={{ display: 'none', fontFamily: 'Inter, system-ui, sans-serif', color: '#18181b', border: '1px solid #e4e4e7', borderRadius: '8px', padding: '16px 20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '8px', letterSpacing: '-0.02em' }}>FTZ SAVINGS ANALYSIS</h2>
              <p style={{ fontSize: '12px', margin: '3px 0' }}><strong>Prepared by:</strong> ChiaYu Chen</p>
              <p style={{ fontSize: '12px', margin: '3px 0' }}><strong>Email:</strong> chiayu.chen820@gmail.com</p>
              <p style={{ fontSize: '12px', margin: '3px 0' }}><strong>LinkedIn:</strong> linkedin.com/in/chiayu-chen-05b1bb363</p>
              <p style={{ fontSize: '12px', margin: '3px 0' }}><strong>Date:</strong> {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            {/* ── Empty state ── */}
            {empty ? (
              <div className="bg-white rounded-2xl border border-dashed border-zinc-300 shadow-sm flex flex-col items-center justify-center py-20 px-8 text-center">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">
                  <BarChart2 size={22} className="text-indigo-400" />
                </div>
                <p className="text-zinc-500 text-sm font-medium leading-relaxed max-w-xs">
                  Enter your import data on the left to calculate your estimated FTZ savings.
                </p>
                <p className="text-zinc-300 text-xs mt-2">Fields 1–12 · Real-time results</p>
              </div>
            ) : (
              <>
                {/* ── Hero: F24 + F25 ── */}
                <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 pt-6 pb-5 grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest mb-1">
                        First Year Savings <span className="text-indigo-300 font-normal normal-case text-[10px]">(Field 24)</span>
                      </p>
                      <p className={`text-3xl font-black tabular-nums leading-none ${c.f24 >= 0 ? 'text-white' : 'text-red-300'}`}>
                        {c.f24 >= 0 ? '+' : ''}{usd(c.f24)}
                      </p>
                      <p className="text-indigo-300 text-[10px] mt-1">Includes deferred duty benefit</p>
                    </div>
                    <div>
                      <p className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest mb-1">
                        Savings Per Year <span className="text-indigo-300 font-normal normal-case text-[10px]">(Field 25)</span>
                      </p>
                      <p className={`text-3xl font-black tabular-nums leading-none ${c.f25 >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                        {c.f25 >= 0 ? '+' : ''}{usd(c.f25)}
                      </p>
                      <p className="text-indigo-300 text-[10px] mt-1">After first year (ongoing)</p>
                    </div>
                  </div>
                  <div className="bg-black/15 px-6 py-3 grid grid-cols-3 gap-3 text-white text-center">
                    <div>
                      <p className="text-indigo-200 text-[10px] leading-tight">Weekly Entry Savings</p>
                      <p className="font-bold tabular-nums text-sm">{usd(c.f23)}</p>
                    </div>
                    <div>
                      <p className="text-indigo-200 text-[10px] leading-tight">FTZ MPF / Year</p>
                      <p className="font-bold tabular-nums text-sm">{usd(c.f18)}</p>
                    </div>
                    <div>
                      <p className="text-indigo-200 text-[10px] leading-tight">Inverted Tariff</p>
                      <p className="font-bold tabular-nums text-sm">{usd(c.f15)}</p>
                    </div>
                  </div>
                </div>

                {/* ── Duty Advantages ── */}
                <RSection title="Duty Advantages" accent="indigo">
                  <RRow
                    label="Deferred Duties"
                    fieldNum="13"
                    value={c.f13}
                    note="First year only — reflects cost of capital on deferred duty payments"
                    fns={[]}
                  />
                  <RRow
                    label="Cost of Capital"
                    fieldNum="14"
                    value={c.f14}
                    note="Ongoing benefit from deferring duties on inventory held in FTZ"
                    gray={false}
                  />
                  <RRow
                    label="Duty Reduction — Inverted Tariff"
                    fieldNum="15"
                    value={c.f15}
                    note={
                      !c.invertedOk && num(inp.f4) > 0
                        ? null
                        : "Only applies when imported part duty rate exceeds finished goods duty rate"
                    }
                    fns={[2]}
                  />
                  {!c.invertedOk && (num(inp.f4) > 0 || num(inp.f5) > 0) && (
                    <div className="flex items-start gap-2 py-2 pb-3">
                      <Info size={13} className="text-indigo-400 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] text-indigo-500 leading-snug">
                        ⓘ Inverted tariff savings require part duty rate &gt; finished product duty rate
                      </p>
                    </div>
                  )}
                </RSection>

                {/* ── Duty Elimination ── */}
                <RSection title="Duty Elimination" accent="green">
                  <RRow
                    label="Re-exports"
                    fieldNum="16"
                    value={c.f16}
                    note="Duties eliminated on goods re-exported without entering U.S. commerce"
                  />
                  <RRow
                    label="Scrap"
                    fieldNum="17"
                    value={c.f17}
                    note="Duties eliminated on imported merchandise that becomes scrap/waste in production"
                  />
                </RSection>

                {/* ── Weekly Entry Advantages ── */}
                <RSection title="Weekly Entry Advantages" accent="blue">
                  <RRow
                    label="Estimated Annual MPF with FTZ Weekly Entry"
                    fieldNum="18"
                    value={c.f18}
                    note="FTZ consolidates all shipments into one weekly entry per week"
                    gray
                    fns={[1]}
                  />
                  <RRow
                    label="MPF Savings Opportunity"
                    fieldNum="19"
                    value={c.f19}
                    green={c.f19 >= 0}
                    warn={c.f19 < 0}
                    fns={[1]}
                  />
                  {c.mpfNeg && (
                    <div className="flex items-start gap-2 py-1 pb-2">
                      <AlertCircle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                      <p className="text-[11px] text-amber-600 leading-snug">
                        ⚠ FTZ weekly entry may not reduce MPF for your import volume
                      </p>
                    </div>
                  )}
                  <RRow
                    label="Annual Customs Broker Entry Fees"
                    fieldNum="20"
                    value={c.f20}
                    note="Auto-calculated from inputs — verify against actual broker invoices"
                    gray
                    fns={[3]}
                  />
                  <RRow
                    label="Est. Annual Broker Entry Fees with FTZ Weekly Entry"
                    fieldNum="21"
                    value={c.f21}
                    gray
                  />
                  <RRow
                    label="Broker Entry Fee Savings Opportunity"
                    fieldNum="22"
                    value={c.f22}
                    green={c.f22 >= 0}
                  />
                  <RRow
                    label="Total Estimated Weekly Entry Savings"
                    fieldNum="23"
                    value={c.f23}
                    green={c.f23 >= 0}
                  />
                </RSection>

                {/* ── Total Estimated Savings ── */}
                <RSection title="Total Estimated Savings" accent="violet">
                  <RRow
                    label="First Year Savings"
                    fieldNum="24"
                    value={c.f24}
                    green={c.f24 >= 0}
                  />
                  <RRow
                    label="Savings Per Year (after first year)"
                    fieldNum="25"
                    value={c.f25}
                    green={c.f25 >= 0}
                  />
                  <div className="py-2" />
                </RSection>

                {/* ── Bar Chart ── */}
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
                  <h3 className="font-semibold text-zinc-800 text-sm">Cost Comparison</h3>
                  <p className="text-xs text-zinc-400 mb-4">Without FTZ vs. With FTZ — by cost category</p>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 4, right: 8, left: 0, bottom: 4 }}
                      barCategoryGap="30%"
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: '#71717a' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={axisK}
                        tick={{ fontSize: 11, fill: '#a1a1aa' }}
                        axisLine={false}
                        tickLine={false}
                        width={56}
                      />
                      <Tooltip content={<CTooltip />} />
                      <Legend
                        wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                        iconType="square"
                        iconSize={10}
                      />
                      <Bar dataKey="Without FTZ" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                      <Bar dataKey="With FTZ"    fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* ── Footnotes ── */}
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Footnotes</p>
                  <ol className="space-y-2 list-none">
                    {[
                      'MPF is assessed at 0.3464% of the value of the merchandise, with a minimum of $33.58 and a maximum of $651.50 per entry.',
                      'Duty Reduction applies only when the duty rate on imported components exceeds the duty rate on finished goods (inverted tariff).',
                      'Broker savings are estimated based on the average broker fee per entry provided.',
                    ].map((text, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-50 rounded px-1.5 py-0.5 flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <p className="text-xs text-zinc-400 leading-relaxed">{text}</p>
                      </li>
                    ))}
                  </ol>
                  <p className="text-[11px] text-zinc-300 mt-4 pt-3 border-t border-zinc-100">
                    Estimates are for illustrative purposes only. Consult a licensed customs broker or
                    certified FTZ specialist before making operational decisions.
                  </p>
                </div>

              </>
            )}
          </div>{/* end right column */}

        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-4 text-center">
          <p className="text-xs text-slate-400">
            Built by ChiaYu Chen ·{' '}
            <a href="mailto:chiayu.chen820@gmail.com" className="hover:text-indigo-600 transition-colors">
              chiayu.chen820@gmail.com
            </a>{' '}
            ·{' '}
            <a
              href="https://linkedin.com/in/chiayu-chen-05b1bb363"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-600 transition-colors"
            >
              linkedin.com/in/chiayu-chen-05b1bb363
            </a>
          </p>
        </div>
      </footer>


    </div>
  );
}
