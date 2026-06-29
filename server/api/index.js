import 'dotenv/config';
import app from '../src/app.js';
import connectDB from '../src/config/db.js';

// Vercel serverless entry point. The Express `app` is itself a (req, res)
// handler, so we just ensure the (cached) DB connection is ready first and
// then delegate the request to Express. Note: no app.listen() here.
export default async function handler(req, res) {
  try {
    await connectDB();
  } catch {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: false, message: 'Database connection failed' }));
    return;
  }
  return app(req, res);
}
