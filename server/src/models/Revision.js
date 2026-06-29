import mongoose from 'mongoose';

const revisionSchema = new mongoose.Schema(
  {
    videoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      required: true,
      index: true,
    },
    revisionNumber: { type: Number, required: true, default: 1 },
    scheduledDate: { type: Date, required: true, index: true },
    completedDate: { type: Date, default: null },
    completed: { type: Boolean, default: false },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

revisionSchema.index({ userId: 1, completed: 1, scheduledDate: 1 });

const Revision = mongoose.model('Revision', revisionSchema);
export default Revision;
