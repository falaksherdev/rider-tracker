'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { n1 } from '@/lib/calc';

// Progress card for services that are due after a number of km (oil change, tuning).
export default function ServiceCard({ title, cat, interval, warnAt, refresh }) {
  const [o, setO] = useState(null);
  useEffect(() => { api(`/api/oil?cat=${encodeURIComponent(cat)}`).then(setO).catch(() => {}); }, [refresh, cat]);

  if (!o) return <div className="card h-28 animate-pulse" />;
  if (!o.date) return (
    <div className="card">
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-sm text-zinc-400">No record yet. Tap “+”, choose Repair, pick “{cat}” and enter the date of your last service.</p>
    </div>
  );

  const left = interval - o.km;
  const pct = Math.min(100, Math.max(0, (o.km / interval) * 100));
  const color = left <= 0 ? '#ff4d6d' : left <= warnAt ? '#ffd60a' : '#34f5a0';
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{title}</p>
        <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: color + '33', color }}>
          {left <= 0 ? 'Due now' : `${n1(left)} km left`}
        </span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
        <div><p className="text-xs text-zinc-500">Last done</p><p className="font-bold">{o.date}</p></div>
        <div><p className="text-xs text-zinc-500">Driven</p><p className="font-bold">{n1(o.km)} km</p></div>
        <div><p className="text-xs text-zinc-500">{left <= 0 ? 'Over by' : 'Left'}</p><p className="font-bold" style={{ color }}>{n1(Math.abs(left))} km</p></div>
      </div>
      <p className="mt-2 text-xs text-zinc-500">Every {n1(interval)} km. The count restarts when you add a new {cat} entry.</p>
    </div>
  );
}
