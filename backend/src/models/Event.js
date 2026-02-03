import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date is required'],
      index: true,
    },
    endDateTime: {
      type: Date,
      default: null,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: null,
    },
    city: {
      type: String,
      enum: ['Sydney', 'Other'],
      default: 'Sydney',
      index: true,
    },
    category: {
      type: String,
      enum: [
        'Music',
        'Sports',
        'Arts',
        'Technology',
        'Business',
        'Workshops',
        'Social',
        'Food',
        'Entertainment',
        'Other',
      ],
      default: 'Other',
      index: true,
    },
    imageURL: {
      type: String,
      default: null,
    },
    sourceName: {
      type: String,
      required: [true, 'Source name is required'],
      trim: true,
      index: true,
    },
    sourceURL: {
      type: String,
      required: [true, 'Source URL is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['new', 'updated', 'active', 'inactive'],
      default: 'active',
      index: true,
    },
    lastScrapedAt: {
      type: Date,
      default: Date.now,
    },
    importedAt: {
      type: Date,
      default: null,
    },
    importedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    hash: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    previousHash: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient querying
eventSchema.index({ city: 1, status: 1, dateTime: 1 });
eventSchema.index({ sourceName: 1, sourceURL: 1 });

// Auto-remove old inactive events (90 days)
eventSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 7776000,
    partialFilterExpression: { status: 'inactive' },
  }
);

export default mongoose.model('Event', eventSchema);
