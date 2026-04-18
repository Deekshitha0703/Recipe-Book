/**
 * Authentication Controller
 * 
 * Handles Firebase login requests. We don't need a separate signup flow
 * on the backend because Firebase handles user creation.
 * We just need to verify the Firebase token and ensure the user exists
 * in our MongoDB database.
 */

const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');
const User = require('../models/User');

// Generate JWT for our own backend API auth
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

/**
 * @desc    Login/Register user via Firebase
 * @route   POST /api/auth/firebase-login
 * @access  Public
 */
const firebaseLogin = async (req, res) => {
  try {
    // 1. Get the Firebase ID token from the request body
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: 'No ID token provided' });
    }

    // 2. Verify the ID token using Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    const { uid, email, name, picture } = decodedToken;

    // 3. Check if the user already exists in our MongoDB
    let user = await User.findOne({ firebaseUid: uid });

    // 4. If the user doesn't exist, create a new one (this happens on first login/signup)
    if (!user) {
      // Ensure displayName is set (Google might provide 'name', Email/Pass might not)
      const displayName = name || email.split('@')[0];
      
      user = await User.create({
        firebaseUid: uid,
        email: email,
        displayName: displayName,
        photoURL: picture || '',
      });
    }

    // 5. Generate a JWT token for our backend API
    const token = generateToken(user._id);

    // 6. Return the user info and token
    res.status(200).json({
      _id: user._id,
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      token,
    });
  } catch (error) {
    console.error('Firebase login error:', error);
    res.status(401).json({ message: 'Invalid or expired Firebase token' });
  }
};

module.exports = {
  firebaseLogin,
};
