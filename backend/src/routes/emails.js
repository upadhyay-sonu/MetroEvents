import express from 'express';
import Email from '../models/Email.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

/**
 * GET /api/emails/verify/:token
 * Verify email subscription
 */
router.get(
  '/verify/:token',
  asyncHandler(async (req, res) => {
    const subscription = await Email.findOne({
      verificationToken: req.params.token,
      verifiedAt: { $exists: false },
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired verification link',
        code: 'INVALID_TOKEN',
      });
    }

    subscription.status = 'verified';
    subscription.verifiedAt = new Date();
    subscription.verificationToken = null;
    await subscription.save();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
    });
  })
);

/**
 * POST /api/emails/unsubscribe/:id
 * Unsubscribe from email notifications
 */
router.post(
  '/unsubscribe/:id',
  asyncHandler(async (req, res) => {
    const subscription = await Email.findByIdAndUpdate(
      req.params.id,
      { status: 'unsubscribed' },
      { new: true }
    );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
        code: 'NOT_FOUND',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Unsubscribed successfully',
    });
  })
);

export default router;
