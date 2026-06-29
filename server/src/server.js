import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

// Traditional long-running server entry (local dev / non-serverless hosts).
const start = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error('[server] Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`[server] TubeVault API running on http://localhost:${PORT}`);
  });
};

start();

process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled rejection:', reason);
});
