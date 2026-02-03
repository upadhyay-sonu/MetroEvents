import express from 'express';
import Event from '../models/Event.js';
import ScrapingLog from '../models/ScrapingLog.js';
import Email from '../models/Email.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';
import { runScraping } from '../services/scraper.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(verifyToken, verifyAdmin);

/**
 * GET /api/admin/events
 * Get all events (admin view)
 */
router.get(
  '/events',
  asyncHandler(async (req, res) => {
    const { status, city, page = 1, limit = 50, search } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = { $in: status.split(',') };
    }

    if (city && city !== 'all') {
      query.city = city;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { sourceName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const events = await Event.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Event.countDocuments(query);

    res.status(200).json({
      success: true,
      data: events,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  })
);

/**
 * PATCH /api/admin/events/:id
 * Update event
 */
router.patch(
  '/events/:id',
  asyncHandler(async (req, res) => {
    const { notes, status } = req.body;

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        ...(notes !== undefined && { notes }),
        ...(status !== undefined && { status }),
      },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
        code: 'NOT_FOUND',
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  })
);

/**
 * POST /api/admin/events/:id/import
 * Import event to platform
 */
router.post(
  '/events/:id/import',
  asyncHandler(async (req, res) => {
    const { notes } = req.body;

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      {
        importedAt: new Date(),
        importedBy: req.user.id,
        notes: notes || null,
      },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
        code: 'NOT_FOUND',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event imported successfully',
      data: event,
    });
  })
);

/**
 * DELETE /api/admin/events/:id
 * Delete event
 */
router.delete(
  '/events/:id',
  asyncHandler(async (req, res) => {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
        code: 'NOT_FOUND',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  })
);

/**
 * POST /api/admin/scrape
 * Manually trigger scraping
 */
router.post(
  '/scrape',
  asyncHandler(async (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Scraping started',
    });

    // Run scraping in background
    runScraping().catch((err) => console.error('Manual scrape failed:', err));
  })
);

/**
 * GET /api/admin/scraping-logs
 * Get scraping logs
 */
router.get(
  '/scraping-logs',
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const logs = await ScrapingLog.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await ScrapingLog.countDocuments();

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  })
);

/**
 * GET /api/admin/subscribers
 * Get email subscribers
 */
router.get(
  '/subscribers',
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 50 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const subscribers = await Email.find()
      .populate('eventId', 'title dateTime')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Email.countDocuments();

    res.status(200).json({
      success: true,
      data: subscribers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  })
);

/**
 * GET /api/admin/dashboard
 * Dashboard overview
 */
router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const totalEvents = await Event.countDocuments();
    const newEvents = await Event.countDocuments({ status: 'new' });
    const updatedEvents = await Event.countDocuments({ status: 'updated' });
    const totalSubscribers = await Email.countDocuments();
    const importedEvents = await Event.countDocuments({ importedAt: { $exists: true, $ne: null } });

    const recentLogs = await ScrapingLog.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalEvents,
          newEvents,
          updatedEvents,
          totalSubscribers,
          importedEvents,
        },
        recentScrapingLogs: recentLogs,
      },
    });
  })
);

export default router;
