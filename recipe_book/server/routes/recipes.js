const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  filterRecipes,
  rateRecipe
} = require('../controllers/recipeController');

// Note: Order matters here! Specific routes like /search and /filter
// must come before /:id, otherwise 'search' would be treated as an ID.

// Public routes
router.get('/search', searchRecipes);
router.get('/filter', filterRecipes);
router.get('/', getRecipes);
router.get('/:id', getRecipeById);

// Protected routes (require JWT)
router.post('/', protect, createRecipe);
router.put('/:id', protect, updateRecipe);
router.delete('/:id', protect, deleteRecipe);
router.post('/rate/:id', protect, rateRecipe);

module.exports = router;
