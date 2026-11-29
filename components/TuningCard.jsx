"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { n1 } from "@/lib/calc";

const INTERVAL = 4000; // har itne KM baad tuning (5000 chahiye to yahan badal dein)

export default function TuningCard({ refresh }) {
  const [o, setO] = useState(null);
  useEffect(() => {
    api("/api/oil?cat=Tuning")
      .then(setO)
      .catch(() => {});
  }, [refresh]);

  if (!o) return <div className="card h-28 animate-pulse" />;
  if (!o.date)
    return (
      <div className="card">
        <p className="text-sm font-semibold">Tuning tracker</p>
        <p className="mt-1 text-sm text-zinc-400">
          Abhi koi tuning record nahi. “+” → Repair → Tuning se entry add karein
          (jis din tuning karwayi us din ki date daalein).
        </p>
      </div>
    );

  const left = INTERVAL - o.km;
  const pct = Math.min(100, Math.max(0, (o.km / INTERVAL) * 100));
  const color = left <= 0 ? "#ff4d6d" : left <= 500 ? "#ffd60a" : "#34f5a0";
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Tuning tracker</p>
        <span
          className="rounded-full px-2.5 py-1 text-xs font-semibold"
          style={{ background: color + "33", color }}
        >
          {left <= 0 ? "Tuning due!" : `${n1(left)} km baqi`}
        </span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
        <div>
          <p className="text-xs text-zinc-500">Last tuning</p>
          <p className="font-bold">{o.date}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Chale</p>
          <p className="font-bold">{n1(o.km)} km</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">
            {left <= 0 ? "Over by" : "Baqi"}
          </p>
          <p className="font-bold" style={{ color }}>
            {n1(Math.abs(left))} km
          </p>
        </div>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Har {INTERVAL} km par tuning. Nayi tuning entry add karte hi count 0 se
        shuru.
      </p>
    </div>
  );
}
