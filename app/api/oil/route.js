import Entry from '@/models/Entry';
import { guard } from '@/lib/server';
export const dynamic = 'force-dynamic';

// Returns the date of the last Oil Change (or Tuning) and the km driven since then.
export const GET = guard(async (req) => {
  const cat = new URL(req.url).searchParams.get('cat') === 'Tuning' ? 'Tuning' : 'Oil Change';
  const last = await Entry.findOne({ type: 'maintenance', category: cat })
    .sort({ date: -1, createdAt: -1 }).lean();
  if (!last) return Response.json({ date: null, km: 0 });
  const r = await Entry.aggregate([
    { $match: { $or: [
      { date: { $gt: last.date } },
      { date: last.date, createdAt: { $gt: last.createdAt } },
    ] } },
    { $group: { _id: null, km: { $sum: '$km' } } },
  ]);
  return Response.json({ date: last.date, km: r[0]?.km || 0 });
});
