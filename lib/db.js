import mongoose from 'mongoose';
// Cache the connection so serverless functions (Netlify) do not open a new one on every request.
const cached = global._mongoose || (global._mongoose = { conn: null, promise: null });
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false, maxPoolSize: 5, serverSelectionTimeoutMS: 8000,
    });
  }
  try { cached.conn = await cached.promise; }
  catch (e) { cached.promise = null; throw e; }
  return cached.conn;
}
