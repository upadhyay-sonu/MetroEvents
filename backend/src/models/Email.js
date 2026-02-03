import mongoose from 'mongoose';

const emailSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email format'],
      index: true,
    },
    consentGiven: {
      type: Boolean,
      required: [true, 'Consent is required'],
      default: false,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event ID is required'],
      index: true,
    },
    sourceURL: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['submitted', 'verified', 'bounced', 'unsubscribed'],
      default: 'submitted',
      index: true,
    },
    verificationToken: {
      type: String,
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
emailSchema.index({ email: 1, eventId: 1 });
emailSchema.index({ createdAt: 1 });

export default mongoose.model('Email', emailSchema);
