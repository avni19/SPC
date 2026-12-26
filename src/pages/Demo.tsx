import React, { useState, useEffect, useRef } from 'react';

// ─── types ───────────────────────────────────────────────────────────────────
interface Step {
  id: number;
  emoji: string;
  title: string;
  subtitle: string;
  story: string;
  analogy: string;
  highlight: string;
  color: string;
  accent: string;
  demo: React.ReactNode;
}

// ─── tiny helpers ─────────────────────────────────────────────────────────────
const Coin: React.FC<{ n: string; label: string; color: string }> = ({ n, label, color }) => (
  <div className="flex flex-col items-center gap-1">
    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-black text-xs text-center leading-tight shadow-lg ${color}`}>
      {n}
    </div>
    <span className="text-xs text-gray-500 text-center leading-tight">{label}</span>
  </div>
);

const Tag: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>{label}</span>
);

const AnimNumber: React.FC<{ target: number; prefix?: string; suffix?: string }> = ({ target, prefix = '', suffix = '' }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / 40);
    const id = setInterval(() => {
      start = Math.min(start + step, target);
      setVal(start);
      if (start >= target) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [target]);
  return <span>{prefix}{val.toLocaleString('en-IN')}{suffix}</span>;
};

// ─── step demos ───────────────────────────────────────────────────────────────

const DashboardDemo = () => (
  <div className="space-y-3">
    <p className="text-xs text-gray-500 text-center mb-2">🔴 LIVE right now on your phone or computer</p>
    <div className="grid grid-cols-2 gap-2">
      {[
        { icon: '💰', label: 'Money Earned Today', value: '₹68,420', sub: '+14% vs yesterday', bg: 'bg-green-50 border-green-200' },
        { icon: '📦', label: 'Items Sold Today', value: '29 bills', sub: 'Last bill: 4 min ago', bg: 'bg-blue-50 border-blue-200' },
        { icon: '📉', label: 'Items Running Low', value: '3 items', sub: 'Need to reorder soon!', bg: 'bg-orange-50 border-orange-200' },
        { icon: '🏦', label: 'Money in Bank', value: '₹1.84 L', sub: 'This month total', bg: 'bg-purple-50 border-purple-200' },
      ].map(c => (
        <div key={c.label} className={`rounded-xl p-3 border ${c.bg}`}>
          <div className="text-2xl mb-1">{c.icon}</div>
          <div className="text-xs text-gray-500">{c.label}</div>
          <div className="font-black text-gray-800 text-sm">{c.value}</div>
          <div className="text-xs text-gray-400">{c.sub}</div>
        </div>
      ))}
    </div>
    <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
      <div className="text-xs font-bold text-gray-500 mb-2">💳 Today money came from…</div>
      <div className="flex gap-2">
        {[
          { label: 'UPI / PhonePe', pct: 46, color: 'bg-violet-400' },
          { label: 'Cash', pct: 28, color: 'bg-green-400' },
          { label: 'Credit (later)', pct: 25, color: 'bg-orange-400' },
        ].map(b => (
          <div key={b.label} className="flex-1">
            <div className="text-xs text-gray-500 mb-1">{b.label}</div>
            <div className="rounded-full h-3 bg-gray-200 overflow-hidden">
              <div className={`h-full ${b.color} rounded-full`} style={{ width: `${b.pct}%` }} />
            </div>
            <div className="text-xs font-bold text-gray-700 mt-0.5">{b.pct}%</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const StockDemo = () => {
  const items = [
    { name: 'Pneumatic PU Hose 8mm', stock: 45, min: 100, unit: 'm', status: 'low', emoji: '🔴' },
    { name: 'Counter Shaft', stock: 24, min: 10, unit: 'pcs', status: 'ok', emoji: '🟢' },
    { name: 'Industrial Piston', stock: 42, min: 15, unit: 'pcs', status: 'ok', emoji: '🟢' },
    { name: 'Air Filter (SMC)', stock: 6, min: 20, unit: 'pcs', status: 'low', emoji: '🔴' },
    { name: 'FRL Combo Unit', stock: 11, min: 10, unit: 'pcs', status: 'ok', emoji: '🟡' },
  ];
  return (
    <div className="space-y-2">
      <p className="text-xs text-center text-gray-500">App watches your shelves 24/7 — like a security guard for your stock!</p>
      {items.map(it => (
        <div key={it.name} className={`flex items-center gap-2 p-2 rounded-lg border ${it.status === 'low' ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'}`}>
          <span className="text-lg">{it.emoji}</span>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-gray-700 truncate">{it.name}</div>
            <div className="text-xs text-gray-400">Left: {it.stock} {it.unit} · Min needed: {it.min}</div>
            <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${it.status === 'low' ? 'bg-red-400' : 'bg-green-400'}`}
                style={{ width: `${Math.min((it.stock / it.min) * 100, 100)}%` }}
              />
            </div>
          </div>
          {it.status === 'low' && (
            <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-bold shrink-0">Order!</span>
          )}
        </div>
      ))}
    </div>
  );
};

const BillingDemo = () => {
  const [added, setAdded] = useState<string[]>([]);
  const cart = [
    { name: 'PU Hose 8mm', price: 80, qty: 10, unit: 'm' },
    { name: 'Industrial Piston', price: 1200, qty: 2, unit: 'pcs' },
  ].filter(i => added.includes(i.name));
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const gst = Math.round(total * 0.18);

  return (
    <div className="space-y-3">
      <p className="text-xs text-center text-gray-500">Tap a product → it goes in the bill. That's it! 🎉</p>
      <div className="grid grid-cols-2 gap-2">
        {[
          { name: 'PU Hose 8mm', price: '₹80/m', emoji: '🟡' },
          { name: 'Industrial Piston', price: '₹1,200', emoji: '⚙️' },
          { name: 'Air Filter', price: '₹650', emoji: '💨' },
          { name: 'Counter Shaft', price: '₹3,578', emoji: '🔩' },
        ].map(p => (
          <button
            key={p.name}
            onClick={() => setAdded(a => a.includes(p.name) ? a.filter(x => x !== p.name) : [...a, p.name])}
            className={`p-2 rounded-xl border-2 text-left transition-all ${added.includes(p.name) ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white hover:border-blue-300'}`}
          >
            <div className="text-xl">{p.emoji}</div>
            <div className="text-xs font-bold text-gray-700 leading-tight">{p.name}</div>
            <div className="text-xs text-blue-600 font-bold">{p.price}</div>
            {added.includes(p.name) && <div className="text-xs text-green-600 font-bold">✓ Added!</div>}
          </button>
        ))}
      </div>
      {cart.length > 0 && (
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
          <div className="text-xs font-bold text-gray-600 mb-2">🧾 Bill so far…</div>
          {cart.map(i => (
            <div key={i.name} className="flex justify-between text-xs text-gray-700 py-0.5">
              <span>{i.name} × {i.qty}</span>
              <span className="font-bold">₹{(i.price * i.qty).toLocaleString('en-IN')}</span>
            </div>
          ))}
          <div className="border-t mt-1 pt-1 flex justify-between text-xs text-gray-500">
            <span>GST (18%)</span><span>₹{gst.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-green-700 mt-1">
            <span>Total</span><span>₹{(total + gst).toLocaleString('en-IN')}</span>
          </div>
          <button className="mt-2 w-full bg-green-500 text-white text-xs font-bold py-2 rounded-lg">
            Print Bill & Done ✅
          </button>
        </div>
      )}
      {cart.length === 0 && (
        <div className="text-center text-xs text-gray-400 py-2">👆 Tap any product above to add it</div>
      )}
    </div>
  );
};

const CashDemo = () => {
  const notes = [
    { val: 500, count: 10 },
    { val: 200, count: 8 },
    { val: 100, count: 15 },
    { val: 50, count: 12 },
  ];
  const total = notes.reduce((s, n) => s + n.val * n.count, 0);
  return (
    <div className="space-y-3">
      <p className="text-xs text-center text-gray-500">At closing time, just count notes & coins. App does the math! 🧮</p>
      <div className="grid grid-cols-4 gap-2">
        {notes.map(n => (
          <div key={n.val} className="bg-green-50 border border-green-200 rounded-xl p-2 text-center">
            <div className="text-xs text-gray-500">₹{n.val}</div>
            <div className="text-xl font-black text-green-700">{n.count}</div>
            <div className="text-xs text-gray-400">notes</div>
            <div className="text-xs font-bold text-green-600">= ₹{(n.val * n.count).toLocaleString('en-IN')}</div>
          </div>
        ))}
      </div>
      <div className="bg-gray-800 rounded-xl p-3 text-white">
        <div className="flex justify-between text-xs text-gray-300 mb-1">
          <span>Cash you counted</span><span className="font-bold text-white">₹{total.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between text-xs text-gray-300 mb-1">
          <span>Cash app expected</span><span className="font-bold text-white">₹{(total + 400).toLocaleString('en-IN')}</span>
        </div>
        <div className="border-t border-gray-600 mt-1 pt-1 flex justify-between text-sm font-black">
          <span>Difference</span>
          <span className="text-orange-400">-₹400 ⚠️</span>
        </div>
        <div className="text-xs text-gray-400 mt-1">App alerts you if cash is short → helps catch mistakes!</div>
      </div>
    </div>
  );
};

const GSTDemo = () => (
  <div className="space-y-3">
    <p className="text-xs text-center text-gray-500">Old way: 2 weeks + CA + headache. New way: 1 click! ✨</p>
    <div className="space-y-2">
      {[
        { icon: '📄', title: 'GSTR-1 Report', desc: 'All your sales — ready for CA or filing directly', ready: true },
        { icon: '🧾', title: 'HSN Summary', desc: 'What products you sold, by tax code — 1 click download', ready: true },
        { icon: '📦', title: 'Stock Value Report', desc: 'Total value of items sitting on your shelf right now', ready: true },
        { icon: '📉', title: 'Slow Moving Items', desc: 'Products that are not selling — stop wasting money!', ready: true },
        { icon: '👥', title: 'Customer Dues Report', desc: "Who owes you money and how long it's been", ready: true },
      ].map(r => (
        <div key={r.title} className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-gray-100">
          <span className="text-2xl">{r.icon}</span>
          <div className="flex-1">
            <div className="text-xs font-bold text-gray-800">{r.title}</div>
            <div className="text-xs text-gray-400">{r.desc}</div>
          </div>
          <button className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded-lg font-bold shrink-0">
            Download ⬇️
          </button>
        </div>
      ))}
    </div>
  </div>
);

const SummaryDemo = () => (
  <div className="space-y-4">
    <p className="text-sm text-center text-gray-600 font-medium">Before this app vs After this app 👇</p>
    <div className="grid grid-cols-2 gap-3">
      {[
        { before: '📒 Write bills by hand', after: '📱 Tap → Bill printed in 10 seconds' },
        { before: '🤔 Guess what stock is left', after: '📦 App tells you exactly + alerts you' },
        { before: '😩 Add up cash end of day', after: '🤖 App counts it for you' },
        { before: '😰 Panic during GST time', after: '✅ Reports ready in 1 click' },
        { before: '😤 Forget who owes money', after: '👥 All dues tracked automatically' },
        { before: '❓ No idea which item earns most', after: '📊 Top sellers shown on dashboard' },
      ].map((r, i) => (
        <React.Fragment key={i}>
          <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-gray-700">{r.before}</div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-2.5 text-xs text-gray-700">{r.after}</div>
        </React.Fragment>
      ))}
    </div>
    <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 text-white text-center">
      <div className="text-3xl mb-1">🎉</div>
      <div className="font-black text-lg">Your shop runs itself!</div>
      <div className="text-sm text-green-100 mt-1">Focus on growing — not on paperwork</div>
    </div>
  </div>
);

// ─── step definitions ─────────────────────────────────────────────────────────
const STEPS: Step[] = [
  {
    id: 1,
    emoji: '🏪',
    title: 'Your Magic Dashboard',
    subtitle: 'Like a scoreboard for your shop',
    story: 'Imagine a giant TV screen in your shop that shows you — right now — how much money you made today, what you sold, and what\'s running out. You don\'t have to call anyone or check registers. It just shows up!',
    analogy: '💡 Like a cricket score on TV — always live, always updated!',
    highlight: 'Open app → See today\'s money in 2 seconds',
    color: 'from-blue-500 to-indigo-600',
    accent: 'bg-blue-50 border-blue-200 text-blue-700',
    demo: <DashboardDemo />,
  },
  {
    id: 2,
    emoji: '📦',
    title: 'Your Smart Stock Room',
    subtitle: 'App counts your items — so you don\'t have to',
    story: 'Every time a customer buys a Pneumatic Hose, the app automatically removes it from your stock count. And if only a few are left, it turns RED and says "Order more!" — just like your phone warns you when battery is low!',
    analogy: '💡 Like your phone\'s battery warning — it tells you before you run out!',
    highlight: 'Zero manual counting. App does it all.',
    color: 'from-orange-500 to-amber-600',
    accent: 'bg-orange-50 border-orange-200 text-orange-700',
    demo: <StockDemo />,
  },
  {
    id: 3,
    emoji: '🧾',
    title: 'Super Fast Billing',
    subtitle: 'Make a GST bill in under 30 seconds',
    story: 'Customer wants 10 metres of hose and 2 pistons? Just tap-tap-tap on the screen. The app adds the prices, calculates GST, prints the bill. No calculator. No mistakes. No waiting. Customer happy!',
    analogy: '💡 Like ordering on Swiggy — tap what you want, bill is ready!',
    highlight: 'GST calculated automatically. Never wrong.',
    color: 'from-green-500 to-emerald-600',
    accent: 'bg-green-50 border-green-200 text-green-700',
    demo: <BillingDemo />,
  },
  {
    id: 4,
    emoji: '💰',
    title: 'End of Day Cash Check',
    subtitle: 'Count notes — app does the rest',
    story: 'At 7pm when you close shop, just count how many ₹500, ₹200, ₹100 notes are in the drawer. App already knows how much cash should be there. If something doesn\'t match, it tells you right away. No more missing money surprises!',
    analogy: '💡 Like a school teacher marking attendance — it spots who\'s missing!',
    highlight: 'Catch cash mistakes the same day — not weeks later.',
    color: 'from-gray-700 to-gray-900',
    accent: 'bg-gray-50 border-gray-200 text-gray-700',
    demo: <CashDemo />,
  },
  {
    id: 5,
    emoji: '📊',
    title: 'GST & Reports — 1 Click',
    subtitle: 'Tax time was never this easy',
    story: 'Every year shop owners spend weeks collecting bills, adding them up, calling the CA in panic. With this app, all your reports are ready whenever you need them. Click download — done. Your CA will be shocked!',
    analogy: '💡 Like Google Maps printing your whole trip summary with one click!',
    highlight: 'GSTR-1, stock reports, dues — all ready instantly.',
    color: 'from-purple-500 to-violet-600',
    accent: 'bg-purple-50 border-purple-200 text-purple-700',
    demo: <GSTDemo />,
  },
  {
    id: 6,
    emoji: '🚀',
    title: 'Your Shop on Autopilot',
    subtitle: 'Less work. More money. Zero stress.',
    story: 'You started SPC with hard work. Now let the app handle the boring stuff — counting, calculating, tracking, reporting. You focus on customers and growth. The app runs the back office.',
    analogy: '💡 Like having a full-time accountant + store manager + data analyst for free!',
    highlight: 'More time for you. Less time on paperwork.',
    color: 'from-rose-500 to-pink-600',
    accent: 'bg-rose-50 border-rose-200 text-rose-700',
    demo: <SummaryDemo />,
  },
];

// ─── main component ───────────────────────────────────────────────────────────
export const Demo: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const step = STEPS[current];

  const go = (idx: number) => {
    setAnimKey(k => k + 1);
    setCurrent(idx);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10" ref={topRef}>
      {/* ── hero header ──────────────────────────────────────────────────── */}
      <div className={`bg-gradient-to-br ${step.color} text-white px-5 pt-8 pb-6`}>
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
              🎬 DEMO — Step {current + 1} of {STEPS.length}
            </span>
          </div>
          <div className="text-6xl mb-3" key={`emoji-${animKey}`}>{step.emoji}</div>
          <h1 className="text-2xl font-black leading-tight">{step.title}</h1>
          <p className="text-white/80 text-sm mt-1">{step.subtitle}</p>
        </div>
      </div>

      {/* ── step pills ───────────────────────────────────────────────────── */}
      <div className="max-w-lg mx-auto px-4 py-3 overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => go(i)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                i === current
                  ? 'bg-gray-800 text-white border-gray-800'
                  : i < current
                  ? 'bg-gray-200 text-gray-600 border-gray-200'
                  : 'bg-white text-gray-500 border-gray-200'
              }`}
            >
              {i < current ? '✅' : s.emoji} {s.title.split(' ').slice(0, 2).join(' ')}
            </button>
          ))}
        </div>
      </div>

      {/* ── content ──────────────────────────────────────────────────────── */}
      <div className="max-w-lg mx-auto px-4 space-y-4" key={`body-${animKey}`}>

        {/* story */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">📖 The Story</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{step.story}</p>
          <div className={`mt-3 rounded-xl p-3 border text-xs font-medium ${step.accent}`}>
            {step.analogy}
          </div>
        </div>

        {/* live demo */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">👇 See it Live</h2>
          {step.demo}
        </div>

        {/* key takeaway */}
        <div className={`rounded-2xl p-4 border ${step.accent}`}>
          <div className="text-xs font-bold opacity-70 mb-1">⭐ REMEMBER THIS</div>
          <div className="font-black text-sm">{step.highlight}</div>
        </div>

        {/* nav buttons */}
        <div className="flex gap-3 pt-2">
          {current > 0 && (
            <button
              onClick={() => go(current - 1)}
              className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-bold text-gray-600 bg-white"
            >
              ← Back
            </button>
          )}
          {current < STEPS.length - 1 ? (
            <button
              onClick={() => go(current + 1)}
              className={`flex-1 py-3 rounded-xl text-white text-sm font-black bg-gradient-to-r ${step.color} shadow-md`}
            >
              Next: {STEPS[current + 1].title.split(' ').slice(0, 3).join(' ')} →
            </button>
          ) : (
            <button
              onClick={() => go(0)}
              className="flex-1 py-3 rounded-xl text-white text-sm font-black bg-gradient-to-r from-green-500 to-emerald-600 shadow-md"
            >
              🔄 Restart Demo
            </button>
          )}
        </div>

        {/* progress bar */}
        <div className="flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              onClick={() => go(i)}
              className={`flex-1 h-1.5 rounded-full cursor-pointer transition-all ${i <= current ? 'bg-gray-800' : 'bg-gray-200'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
