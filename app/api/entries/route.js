import mongoose from "mongoose";
import Entry from "@/models/Entry";
import { guard } from "@/lib/server";
export const dynamic = "force-dynamic";
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const APPS = ["InDrive", "Yango", "Other"];
const num = (v) => (Number.isFinite(+v) && +v >= 0 && +v < 1e8 ? +v : 0);

export const PUT = guard(async (req, { params }) => {
  if (!mongoose.isValidObjectId(params.id))
    return Response.json({ error: "Invalid id" }, { status: 400 });
  const b = await req.json();
  const e = await Entry.findById(params.id);
  if (!e) return Response.json({ error: "Entry nahi mili" }, { status: 404 });

  if (DATE.test(b.date || "")) e.date = b.date;
  if (APPS.includes(b.app)) e.app = b.app;
  if (b.note !== undefined) e.note = String(b.note).slice(0, 200);
  if (b.amount !== undefined) e.amount = num(b.amount);
  if (b.km !== undefined) e.km = num(b.km);
  if (e.type === "maintenance" && b.category)
    e.category = String(b.category).slice(0, 40);
  if (e.type === "fuel") {
    if (b.petrolPrice !== undefined) e.petrolPrice = num(b.petrolPrice);
    if (typeof b.full === "boolean") e.category = b.full ? "Full Tank" : "";
    e.liters = e.petrolPrice
      ? Math.round((e.amount / e.petrolPrice) * 100) / 100
      : 0;
  }
  const bad = ["km", "personal"].includes(e.type) ? e.km <= 0 : e.amount <= 0;
  if (bad)
    return Response.json({ error: "Value zaroori hai" }, { status: 400 });
  await e.save();
  return Response.json(e.toObject());
});

export const DELETE = guard(async (_req, { params }) => {
  if (!mongoose.isValidObjectId(params.id))
    return Response.json({ error: "Invalid id" }, { status: 400 });
  await Entry.findByIdAndDelete(params.id);
  return Response.json({ ok: true });
});
