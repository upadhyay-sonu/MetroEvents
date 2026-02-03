import express from 'express';
import Event from '../models/Event.js';
import Email from '../models/Email.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/events
 * Fetch events with filters
 */
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    try {
      // Parse query parameters safely
      const city = req.query.city || 'Sydney';
      const category = req.query.category || null;
      const statusParam = req.query.status || 'active';
      const startDate = req.query.startDate || null;
      const endDate = req.query.endDate || null;
      const search = req.query.search || null;

      // Parse pagination - ensure they're numbers
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 20));

      // Log incoming request
      console.log(`📍 GET /api/events | city=${city}, page=${page}, limit=${limit}`);

      // Build MongoDB query
      const query = {
        city: city,
      };

      // Handle status parameter safely
      const statusArray = statusParam
        .split(',')
        .map((s) => s.trim())
        .filter((s) => ['new', 'updated', 'active', 'inactive'].includes(s));

      if (statusArray.length > 0) {
        query.status = { $in: statusArray };
      } else {
        // Default to active if nothing specified
        query.status = { $in: ['active'] };
      }

      // Optional filters
      if (category) {
        query.category = category;
      }

      if (startDate && endDate) {
        try {
          const start = new Date(startDate);
          const end = new Date(endDate);
          if (!isNaN(start) && !isNaN(end)) {
            query.dateTime = {
              $gte: start,
              $lte: end,
            };
          }
        } catch (err) {
          console.warn(`⚠️  Invalid date range: ${startDate} - ${endDate}`);
        }
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { venue: { $regex: search, $options: 'i' } },
        ];
      }

      // Calculate skip for pagination
      const skip = (page - 1) * limit;

      // Fetch events
      const events = await Event.find(query)
        .sort({ dateTime: 1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Count total matching events
      const total = await Event.countDocuments(query);

      // If no events found and it's the default query, insert demo events
      if (total === 0 && city === 'Sydney' && !category && !search) {
        console.log('📋 No events in DB. Inserting demo events...');
        const DEMO_EVENTS = [
          {
            title: 'Sydney Tech Conference 2025',
            description: 'Leading technology conference featuring keynote speakers from major tech companies',
            dateTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            venue: 'Sydney Convention Centre, Darling Harbour',
            city: 'Sydney',
            category: 'Technology',
            price: '$99',
            status: 'active',
            sourceURL: 'https://example.com/event/tech-conference',
          },
          {
            title: 'Sydney Food Festival',
            description: 'Celebrate local cuisine from Sydney\'s best restaurants and food vendors',
            dateTime: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
            venue: 'Hyde Park, Sydney',
            city: 'Sydney',
            category: 'Food & Drink',
            price: 'Free',
            status: 'active',
            sourceURL: 'https://example.com/event/food-festival',
          },
          {
            title: 'Sydney Music Festival',
            description: 'Multi-day music festival featuring local and international artists',
            dateTime: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
            venue: 'Centennial Park, Sydney',
            city: 'Sydney',
            category: 'Music',
            price: '$150',
            status: 'active',
            sourceURL: 'https://example.com/event/music-festival',
          },
          {
            title: 'Sydney Art Exhibition',
            description: 'Contemporary art exhibition showcasing emerging Sydney artists',
            dateTime: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
            venue: 'Art Gallery of NSW, The Domain',
            city: 'Sydney',
            category: 'Art & Culture',
            price: '$25',
            status: 'active',
            sourceURL: 'https://example.com/event/art-exhibition',
          },
          {
            title: 'Sydney Marathon 2025',
            description: 'Annual marathon through iconic Sydney landmarks and beaches',
            dateTime: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
            venue: 'Starting at Sydney Opera House',
            city: 'Sydney',
            category: 'Sports & Fitness',
            price: '$85',
            status: 'active',
            sourceURL: 'https://example.com/event/marathon',
          },
        ];

        try {
          await Event.insertMany(DEMO_EVENTS);
          console.log('✓ Demo events inserted successfully');
        } catch (insertError) {
          console.warn('⚠️  Could not insert demo events:', insertError.message);
        }

        // Re-fetch with demo events
        const updatedEvents = await Event.find(query)
          .sort({ dateTime: 1 })
          .skip(skip)
          .limit(limit)
          .lean();
        const updatedTotal = await Event.countDocuments(query);

        console.log(`✓ Demo events loaded: ${updatedEvents.length} (total: ${updatedTotal})`);
        return res.status(200).json({
          success: true,
          data: updatedEvents,
          pagination: {
            page: page,
            limit: limit,
            total: updatedTotal,
            pages: Math.ceil(updatedTotal / limit) || 1,
          },
        });
      }

      // Log results
      console.log(`✓ Events found: ${events.length} (total: ${total})`);

      // Return success response - ALWAYS 200, even for empty results
      res.status(200).json({
        success: true,
        data: events,
        pagination: {
          page: page,
          limit: limit,
          total: total,
          pages: Math.ceil(total / limit) || 1,
        },
      });
    } catch (error) {
      console.error(`❌ /api/events error: ${error.message}`, error.stack);

      // Return error response but don't crash
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch events',
        code: 'FETCH_ERROR',
        data: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          pages: 0,
        },
      });
    }
  })
);

/**
 * GET /api/events/:id
 * Get single event
 */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    try {
      const event = await Event.findById(req.params.id).lean();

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
    } catch (error) {
      console.error(`❌ /api/events/:id error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch event',
        code: 'FETCH_ERROR',
      });
    }
  })
);

/**
 * POST /api/events/:id/subscribe
 * Subscribe to event (save email)
 */
router.post(
  '/:id/subscribe',
  asyncHandler(async (req, res) => {
    try {
      const { email, consentGiven } = req.body;

      if (!email || !consentGiven) {
        return res.status(400).json({
          success: false,
          message: 'Email and consent are required',
          code: 'VALIDATION_ERROR',
        });
      }

      const event = await Event.findById(req.params.id);
      if (!event) {
        return res.status(404).json({
          success: false,
          message: 'Event not found',
          code: 'NOT_FOUND',
        });
      }

      // Check if email already subscribed to this event
      const existingSubscription = await Email.findOne({
        email,
        eventId: req.params.id,
      });

      if (existingSubscription) {
        return res.status(409).json({
          success: false,
          message: 'Email already subscribed to this event',
          code: 'DUPLICATE_ENTRY',
        });
      }

      const subscription = new Email({
        email,
        consentGiven,
        eventId: req.params.id,
        sourceURL: event.sourceURL,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      });

      await subscription.save();

      res.status(201).json({
        success: true,
        message: 'Subscription created successfully',
        data: {
          id: subscription._id,
          email: subscription.email,
          eventId: subscription.eventId,
        },
      });
    } catch (error) {
      console.error(`❌ /api/events/:id/subscribe error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: 'Failed to create subscription',
        code: 'SUBSCRIPTION_ERROR',
      });
    }
  })
);

/**
 * GET /api/events/stats/summary
 * Get event statistics
 */
router.get(
  '/stats/summary',
  asyncHandler(async (req, res) => {
    try {
      const total = await Event.countDocuments({ status: { $ne: 'inactive' } });
      const newEvents = await Event.countDocuments({ status: 'new' });
      const updated = await Event.countDocuments({ status: 'updated' });
      const categories = await Event.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      console.log(`✓ Stats: total=${total}, new=${newEvents}, updated=${updated}`);

      res.status(200).json({
        success: true,
        data: {
          total,
          new: newEvents,
          updated,
          categories,
        },
      });
    } catch (error) {
      console.error(`❌ /api/events/stats/summary error: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch statistics',
        code: 'STATS_ERROR',
        data: {
          total: 0,
          new: 0,
          updated: 0,
          categories: [],
        },
      });
    }
  })
);

export default router;
