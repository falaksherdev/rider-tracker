"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { n1 } from "@/lib/calc";

const TANK = 9; // tanki ki capacity (liter), yahan badal sakte hain

export default function TankCard({ refresh, mileage }) {
  const [t, setT] = useState(null);
  useEffect(() => {
    api("/api/tank")
      .then(setT)
      .catch(() => {});
  }, [refresh]);

  if (!t) return <div className="card h-28 animate-pulse" />;
  if (!t.date)
    return (
      <div className="card">
        <p className="text-sm font-semibold">Petrol tank tracker</p>
        <p className="mt-1 text-sm text-zinc-400">
          Abhi koi full tank record nahi. “+” → Petrol mein jaakar “Tanki full
          ki” par tick lagayein.
        </p>
      </div>
    );

  const m = mileage || 40;
  const used = Math.min(TANK, t.km / m);
  const left = Math.max(0, TANK - t.km / m);
  const pct = (left / TANK) * 100;
  const color = left <= 1.5 ? "#ff4d6d" : left <= 3 ? "#ffd60a" : "#34f5a0";

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Petrol tank tracker</p>
        <span
          className="rounded-full px-2.5 py-1 text-xs font-semibold"
          style={{ background: color + "33", color }}
        >
          {left <= 0 ? "Tanki khali!" : `${n1(left)} L bacha`}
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
          <p className="text-xs text-zinc-500">Use hua</p>
          <p className="font-bold">{n1(used)} L</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Bacha</p>
          <p className="font-bold" style={{ color }}>
            {n1(left)} L
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Chal sakti</p>
          <p className="font-bold">~{n1(left * m)} km</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Last full tank: {t.date} · {n1(t.km)} km chale · {TANK} L tanki, {m}{" "}
        km/l ke hisaab se andaza.
      </p>
    </div>
  );
}
