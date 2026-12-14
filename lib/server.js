import { isAuthed } from './auth';
import { connectDB } from './db';
// Wraps every API route with login check, DB connection and error handling.
export const guard = (fn) => async (req, ctx) => {
  if (!isAuthed()) return Response.json({ error: 'Please log in' }, { status: 401 });
  try { await connectDB(); return await fn(req, ctx); }
  catch (e) { console.error(e); return Response.json({ error: e.message || 'Server error' }, { status: 500 }); }
};
