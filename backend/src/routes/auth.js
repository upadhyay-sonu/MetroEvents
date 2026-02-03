import express from 'express';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/auth/google
 * Initiates Google OAuth login
 */
router.get('/google', (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({
      success: false,
      message: 'Google OAuth not configured',
      code: 'OAUTH_NOT_CONFIGURED',
      instructions: 'See GOOGLE_OAUTH_QUICK_START.md for setup instructions',
    });
  }

  passport.authenticate('google', {
    scope: ['profile', 'email'],
  })(req, res, next);
});

/**
 * GET /api/auth/google/callback
 * Google OAuth callback handler
 * Passport handles the exchange, this completes the flow
 */
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/',
    session: true,
  }),
  asyncHandler(async (req, res) => {
    try {
      // Passport populated req.user with the profile from GoogleStrategy
      const user = req.user;

      // Generate JWT token
      const token = jwt.sign(
        {
          id: user._id,
          email: user.email,
          role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      // Redirect to frontend with token in URL
      // Frontend will extract and store the token
      const frontendUrl = process.env.VITE_BACKEND_URL?.replace('/api', '') || 'http://localhost:5173';
      res.redirect(
        `${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(
          JSON.stringify({
            id: user._id,
            email: user.email,
            name: user.name,
            picture: user.picture,
            role: user.role,
          })
        )}`
      );
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect('/?error=oauth_failed');
    }
  })
);

/**
 * POST /api/auth/google/callback
 * Alternative callback for implicit flow (if frontend sends Google token)
 * Used by frontend that gets access_token directly from Google
 */
router.post(
  '/google/callback',
  asyncHandler(async (req, res) => {
    const { googleId, email, name, picture } = req.body;

    if (!googleId || !email) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: googleId and email',
        code: 'VALIDATION_ERROR',
      });
    }

    let user = await User.findOne({ googleId });

    if (!user) {
      user = new User({
        googleId,
        email,
        name,
        picture,
        role: 'user',
      });
      await user.save();
    } else {
      user.lastLogin = new Date();
      await user.save();
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        role: user.role,
      },
    });
  })
);

/**
 * GET /api/auth/me
 * Get current user info
 * Requires valid JWT token
 */
router.get(
  '/me',
  verifyToken,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        code: 'NOT_FOUND',
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        role: user.role,
      },
    });
  })
);

/**
 * POST /api/auth/logout
 * Logout (client-side token deletion)
 */
router.post('/logout', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export default router;
