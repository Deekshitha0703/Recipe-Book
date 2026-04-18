const express = require('express');
const router = express.Router();
const { firebaseLogin } = require('../controllers/authController');

// POST /api/auth/firebase-login
router.post('/firebase-login', firebaseLogin);

module.exports = router;
