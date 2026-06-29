import mongoose from 'mongoose';

const timestampSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    time: { type: String, required: true }, // "MM:SS" or "HH:MM:SS"
    seconds: { type: Number, required: true, default: 0 }, // precise seek target
  },
  { _id: false }
);

const videoSchema = new mongoose.Schema(
  {
    youtubeId: { type: String, required: true },
    url: { type: String, required: true },
    title: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    channel: { type: String, default: '' },
    duration: { type: String, default: '' }, // formatted "12:34"
    durationSeconds: { type: Number, default: 0 }, // raw length in seconds
    description: { type: String, default: '' },
    publishedAt: { type: Date },

    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    tags: { type: [String], default: [] },
    notes: { type: String, default: '' },
    timestamps: { type: [timestampSchema], default: [] },

    watchStatus: {
      type: String,
      enum: ['not_started', 'watching', 'completed', 'need_revision'],
      default: 'not_started',
    },
    favorite: { type: Boolean, default: false },
    revisionCount: { type: Number, default: 0 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    collection: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

// Full-text search across the key fields.
videoSchema.index({ title: 'text', channel: 'text', tags: 'text', notes: 'text' });
// Prevent duplicate saves of the same video for a user.
videoSchema.index({ userId: 1, youtubeId: 1 }, { unique: true });

const Video = mongoose.model('Video', videoSchema);
export default Video;
