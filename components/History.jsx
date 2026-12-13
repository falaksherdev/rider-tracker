"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { C, n1, rs } from "@/lib/calc";

const META = {
  income: ["💰", "Income", 1],
  fuel: ["⛽", "Petrol", -1],
  maintenance: ["🔧", "Repair", -1],
  commission: ["🧾", "Commission", -1],
  km: ["📍", "Daily KM", 0],
  personal: ["🏠", "Personal KM", 0],
};
const FILTERS = [
  ["all", "Sab"],
  ["income", "💰 Income"],
  ["fuel", "⛽ Petrol"],
  ["maintenance", "🔧 Repair"],
  ["commission", "🧾 Commission"],
  ["km", "📍 Daily KM"],
  ["personal", "🏠 Personal"],
];
const CATS = [
  "Oil Change",
  "Tuning",
  "Tyres",
  "Brakes",
  "Minor Repair",
  "Custom",
];
const Field = ({ label, children }) => (
  <label className="block">
    <span className="mb-1 block text-xs text-zinc-400">{label}</span>
    {children}
  </label>
);

function EditModal({ e, onClose, onSaved }) {
  const inCats = CATS.includes(e.category);
  const [f, setF] = useState({
    date: e.date,
    app: e.app,
    amount: String(e.amount || ""),
    km: String(e.km || ""),
    price: String(e.petrolPrice || ""),
    cat: inCats ? e.category : "Custom",
    custom: inCats ? "" : e.category || "",
    note: e.note || "",
    full: e.category === "Full Tank",
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (x) => setF({ ...f, [k]: x.target.value });
  useEffect(() => {
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = o;
    };
  }, []);

  const hasAmt = ["income", "fuel", "maintenance", "commission"].includes(
    e.type,
  );
  const hasKm = ["income", "km", "personal"].includes(e.type);
  async function save() {
    const body = { date: f.date, app: f.app, note: f.note };
    if (hasAmt) body.amount = +f.amount;
    if (hasKm) body.km = +f.km;
    if (e.type === "fuel") {
      body.petrolPrice = +f.price;
      body.full = f.full;
    }
    if (e.type === "maintenance")
      body.category = f.cat === "Custom" ? f.custom || "Custom" : f.cat;
    if (hasAmt ? !(body.amount > 0) : !(body.km > 0))
      return setErr("Sahi value likhein");
    setBusy(true);
    setErr("");
    try {
      await api(`/api/entries/${e._id}`, { method: "PUT", body });
      onSaved();
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  }
  const num = (k) => (
    <input
      className="input"
      type="number"
      inputMode="decimal"
      step="any"
      min="0"
      value={f[k]}
      onChange={set(k)}
    />
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-black/70"
      onClick={onClose}
    >
      <div
        className="mx-auto max-h-[92dvh] w-full max-w-lg space-y-4 overflow-y-auto overscroll-contain rounded-t-3xl border border-white/10 bg-[#0f1118] p-5"
        style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
        onClick={(x) => x.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Edit {META[e.type][1]}</h2>
          <button
            onClick={onClose}
            className="px-2 text-2xl text-zinc-400"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/[0.05] p-1">
          {["InDrive", "Yango", "Other"].map((a) => (
            <button
              key={a}
              onClick={() => setF({ ...f, app: a })}
              className={`rounded-lg py-2 text-sm font-medium ${f.app === a ? "bg-emerald-400 text-black" : "text-zinc-400"}`}
            >
              {a}
            </button>
          ))}
        </div>
        <Field label="Date">
          <input
            className="input"
            type="date"
            value={f.date}
            onChange={set("date")}
          />
        </Field>
        {hasAmt && <Field label="Amount (Rs)">{num("amount")}</Field>}
        {hasKm && <Field label="KM">{num("km")}</Field>}
        {e.type === "fuel" && (
          <>
            <Field label="Petrol price / liter (Rs)">{num("price")}</Field>
            <label className="flex items-center gap-3 rounded-xl border border-white/10 p-3">
              <input
                type="checkbox"
                className="h-5 w-5 accent-emerald-400"
                checked={f.full}
                onChange={(x) => setF({ ...f, full: x.target.checked })}
              />
              <span className="text-sm">Tanki full ki</span>
            </label>
          </>
        )}
        {e.type === "maintenance" && (
          <>
            <Field label="Category">
              <select className="input" value={f.cat} onChange={set("cat")}>
                {CATS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            {f.cat === "Custom" && (
              <Field label="Custom category">
                <input
                  className="input"
                  value={f.custom}
                  onChange={set("custom")}
                />
              </Field>
            )}
          </>
        )}
        <Field label="Note">
          <input
            className="input"
            value={f.note}
            onChange={set("note")}
            maxLength={200}
          />
        </Field>
        {err && <p className="text-sm text-red-400">{err}</p>}
        <button className="btn-neon w-full" disabled={busy} onClick={save}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

export default function History({ entries, appF, onChanged }) {
  const [scope, setScope] = useState("period");
  const [all, setAll] = useState([]);
  const [type, setType] = useState("all");
  const [cat, setCat] = useState("all");
  const [edit, setEdit] = useState(null);

  const loadAll = () =>
    api("/api/entries?from=2000-01-01&to=2100-12-31")
      .then(setAll)
      .catch(() => {});
  useEffect(() => {
    if (scope === "all") loadAll();
  }, [scope, entries]);

  const base = useMemo(
    () =>
      (scope === "all" ? all : entries).filter(
        (e) => appF === "All" || e.app === appF,
      ),
    [scope, all, entries, appF],
  );
  const cats = useMemo(
    () => [
      ...new Set(
        base
          .filter((e) => e.type === "maintenance" && e.category)
          .map((e) => e.category),
      ),
    ],
    [base],
  );
  const list = base.filter(
    (e) =>
      (type === "all" || e.type === type) &&
      (type !== "maintenance" || cat === "all" || e.category === cat),
  );
  const sum = list.reduce(
    (a, e) => ({
      amt: a.amt + (e.amount || 0),
      km: a.km + (e.km || 0),
      l: a.l + (e.liters || 0),
    }),
    { amt: 0, km: 0, l: 0 },
  );

  const refresh = () => {
    onChanged();
    if (scope === "all") loadAll();
  };
  async function del(id) {
    if (!confirm("Is entry ko delete karna hai?")) return;
    try {
      await api(`/api/entries/${id}`, { method: "DELETE" });
      refresh();
    } catch (e) {
      alert(e.message);
    }
  }

  let summary = `${list.length} entries`;
  if (["income", "fuel", "maintenance", "commission"].includes(type))
    summary += ` · ${rs(sum.amt)}`;
  if (type === "fuel") summary += ` · ${n1(sum.l)} L`;
  if (["km", "personal"].includes(type)) summary += ` · ${n1(sum.km)} km`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/[0.05] p-1">
        {[
          ["period", "Is period"],
          ["all", "Sab record"],
        ].map(([k, n]) => (
          <button
            key={k}
            onClick={() => setScope(k)}
            className={`rounded-lg py-2 text-sm font-medium ${scope === k ? "bg-white/15 text-white" : "text-zinc-400"}`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(([k, n]) => (
          <button
            key={k}
            onClick={() => {
              setType(k);
              setCat("all");
            }}
            className={`chip whitespace-nowrap ${type === k ? "chip-on" : ""}`}
          >
            {n}
          </button>
        ))}
      </div>
      {type === "maintenance" && cats.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {["all", ...cats].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`chip whitespace-nowrap ${cat === c ? "chip-on" : ""}`}
            >
              {c === "all" ? "Sab repair" : c}
            </button>
          ))}
        </div>
      )}
      <p className="text-sm text-zinc-400">{summary}</p>

      {!list.length ? (
        <p className="py-12 text-center text-zinc-500">Koi entry nahi mili.</p>
      ) : (
        <ul className="space-y-2">
          {list.map((e) => {
            const [icon, name, sign] = META[e.type];
            const title =
              e.type === "maintenance" && e.category ? e.category : name;
            const sub = [
              e.date,
              e.km ? `${n1(e.km)} km` : "",
              e.liters ? `${n1(e.liters)} L` : "",
              e.category === "Full Tank" ? "Full tank" : "",
              e.note,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={e._id} className="card flex items-center gap-3 !p-3">
                <span className="text-2xl">{icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {title}{" "}
                    <span className="font-normal" style={{ color: C[e.app] }}>
                      · {e.app}
                    </span>
                  </p>
                  <p className="truncate text-xs text-zinc-500">{sub}</p>
                </div>
                {sign !== 0 && (
                  <span
                    className="font-bold"
                    style={{ color: sign > 0 ? C.InDrive : "#ff4d6d" }}
                  >
                    {sign > 0 ? "+" : "−"}
                    {rs(e.amount).replace("Rs ", "")}
                  </span>
                )}
                <button
                  aria-label="Edit"
                  onClick={() => setEdit(e)}
                  className="px-1.5 py-1 text-zinc-400 active:text-emerald-300"
                >
                  ✏️
                </button>
                <button
                  aria-label="Delete"
                  onClick={() => del(e._id)}
                  className="px-1.5 py-1 text-zinc-500 active:text-red-400"
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {edit && (
        <EditModal
          e={edit}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setEdit(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}
