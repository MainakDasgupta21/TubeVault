import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tubevault';

// Cache the connection across invocations. On serverless platforms (Vercel) the
// module is reused between requests/cold-starts, so without this every request
// would open a brand-new connection and quickly exhaust the database.
let cached = global.__tubevaultMongoose;
if (!cached) {
  cached = global.__tubevaultMongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(MONGO_URI, {
        // Fail fast instead of buffering queries while disconnected (better for serverless).
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => {
        console.log(`[db] MongoDB connected: ${m.connection.host}/${m.connection.name}`);
        return m;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null; // reset so a later request can retry
    console.error('[db] MongoDB connection error:', err.message);
    throw err;
  }
  return cached.conn;
};

export default connectDB;
