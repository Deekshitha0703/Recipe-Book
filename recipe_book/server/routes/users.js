const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getUserProfile,
  addFavorite,
  removeFavorite,
  getFavorites
} = require('../controllers/userController');

// All user routes are protected
router.use(protect);

router.get('/profile', getUserProfile);
router.get('/favorites', getFavorites);
router.post('/favorite/:recipeId', addFavorite);
router.delete('/favorite/:recipeId', removeFavorite);

module.exports = router;
