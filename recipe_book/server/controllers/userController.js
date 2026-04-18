/**
 * User Controller
 * 
 * Handles user-specific actions like fetching profile data
 * and managing favorite recipes.
 */

const User = require('../models/User');
const Recipe = require('../models/Recipe');

/**
 * @desc    Get user profile and their recipes
 * @route   GET /api/users/profile
 * @access  Private (Requires JWT)
 */
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-firebaseUid');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get recipes created by this user
    const recipes = await Recipe.find({ owner: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      user,
      recipes
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user profile', error: error.message });
  }
};

/**
 * @desc    Add a recipe to favorites
 * @route   POST /api/users/favorite/:recipeId
 * @access  Private (Requires JWT)
 */
const addFavorite = async (req, res) => {
  try {
    const recipeId = req.params.recipeId;
    const userId = req.user._id;

    // Check if recipe exists
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Update user's favorites array using $addToSet to avoid duplicates
    const user = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { favorites: recipeId } },
      { new: true }
    );

    res.status(200).json({ 
      message: 'Added to favorites',
      favorites: user.favorites 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add favorite', error: error.message });
  }
};

/**
 * @desc    Remove a recipe from favorites
 * @route   DELETE /api/users/favorite/:recipeId
 * @access  Private (Requires JWT)
 */
const removeFavorite = async (req, res) => {
  try {
    const recipeId = req.params.recipeId;
    const userId = req.user._id;

    // Update user's favorites array using $pull to remove the item
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { favorites: recipeId } },
      { new: true }
    );

    res.status(200).json({ 
      message: 'Removed from favorites',
      favorites: user.favorites 
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove favorite', error: error.message });
  }
};

/**
 * @desc    Get user's favorite recipes (populated)
 * @route   GET /api/users/favorites
 * @access  Private (Requires JWT)
 */
const getFavorites = async (req, res) => {
  try {
    // Find user and populate the favorites array with actual Recipe documents
    // Also populate the owner field of those recipes
    const user = await User.findById(req.user._id)
      .populate({
        path: 'favorites',
        populate: {
          path: 'owner',
          select: 'displayName photoURL'
        }
      });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user.favorites);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch favorites', error: error.message });
  }
};

module.exports = {
  getUserProfile,
  addFavorite,
  removeFavorite,
  getFavorites
};
