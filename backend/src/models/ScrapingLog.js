import mongoose from 'mongoose';

const scrapingLogSchema = new mongoose.Schema(
  {
    sourceName: {
      type: String,
      required: [true, 'Source name is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['success', 'partial', 'failed'],
      default: 'success',
      index: true,
    },
    eventsFound: {
      type: Number,
      default: 0,
    },
    eventsAdded: {
      type: Number,
      default: 0,
    },
    eventsUpdated: {
      type: Number,
      default: 0,
    },
    eventsRemoved: {
      type: Number,
      default: 0,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
      default: null,
    },
    duration: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
scrapingLogSchema.index({ createdAt: -1 });
scrapingLogSchema.index({ sourceName: 1, createdAt: -1 });

export default mongoose.model('ScrapingLog', scrapingLogSchema);
