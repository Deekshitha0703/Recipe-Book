/**
 * Authentication Middleware
 * 
 * Protects routes by requiring a valid JWT token.
 * This middleware expects the JWT token to be passed in the
 * Authorization header as a Bearer token.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header (split "Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Verify token using our JWT secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user by the ID in the payload and attach it to the request object
      // We use .select('-password') to exclude the password if we had one, 
      // but here we just attach the user document without excluding anything
      // since we don't store passwords (Firebase handles that).
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      // Proceed to the next middleware or route handler
      next();
    } catch (error) {
      console.error('Auth middleware error:', error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  // If no token was found at all
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };
