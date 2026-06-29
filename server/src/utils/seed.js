// Optional demo data seeder: creates a demo account with categories,
// collections, and a few sample videos. Run with `npm run seed`.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import Video from '../models/Video.js';
import Revision from '../models/Revision.js';
import { fetchVideoMetadata } from '../services/youtubeService.js';
import { scheduleForRevision } from './spacedRepetition.js';

const DEMO_EMAIL = 'demo@tubevault.dev';
const DEMO_PASSWORD = 'demo1234';

const SAMPLE_URLS = [
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'https://youtu.be/Tn6-PIqc4UM',
  'https://www.youtube.com/watch?v=w7ejDZ8SWv8',
];

const run = async () => {
  await connectDB();

  // Reset demo account.
  const existing = await User.findOne({ email: DEMO_EMAIL });
  if (existing) {
    await Promise.all([
      Video.deleteMany({ userId: existing._id }),
      Category.deleteMany({ userId: existing._id }),
      Collection.deleteMany({ userId: existing._id }),
      Revision.deleteMany({ userId: existing._id }),
      User.deleteOne({ _id: existing._id }),
    ]);
  }

  const user = await User.create({
    name: 'Demo User',
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  });
  console.log(`[seed] Created demo user (${DEMO_EMAIL} / ${DEMO_PASSWORD})`);

  const categories = await Category.insertMany([
    { name: 'React', color: '#3b82f6', icon: 'Atom', userId: user._id },
    { name: 'System Design', color: '#22c55e', icon: 'Layers', userId: user._id },
    { name: 'Algorithms', color: '#f59e0b', icon: 'Cpu', userId: user._id },
  ]);

  const collections = await Collection.insertMany([
    {
      name: 'Frontend Masterclass',
      description: 'Deep dives into modern frontend.',
      color: '#7c3aed',
      icon: 'Rocket',
      userId: user._id,
    },
  ]);

  let saved = 0;
  for (const [i, url] of SAMPLE_URLS.entries()) {
    try {
      const meta = await fetchVideoMetadata(url);
      const video = await Video.create({
        ...meta,
        category: categories[i % categories.length]._id,
        collection: i === 0 ? collections[0]._id : null,
        difficulty: ['easy', 'medium', 'hard'][i % 3],
        tags: ['demo', 'learning'],
        userId: user._id,
      });
      await Revision.create({
        videoId: video._id,
        userId: user._id,
        revisionNumber: 1,
        scheduledDate: scheduleForRevision(1),
      });
      saved += 1;
    } catch (err) {
      console.warn(`[seed] Skipped ${url}: ${err.message}`);
    }
  }

  console.log(`[seed] Saved ${saved} sample videos.`);
  await mongoose.disconnect();
  console.log('[seed] Done.');
  process.exit(0);
};

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
