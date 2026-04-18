/**
 * Recipe Controller
 * 
 * Handles all CRUD operations for recipes, as well as searching,
 * filtering, and rating functionality.
 */

const Recipe = require('../models/Recipe');

/**
 * @desc    Get all recipes
 * @route   GET /api/recipes
 * @access  Public
 */
const getRecipes = async (req, res) => {
  try {
    // Populate the owner field to get the creator's name
    const recipes = await Recipe.find()
      .populate('owner', 'displayName photoURL')
      .sort({ createdAt: -1 });
    
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Could not fetch recipes', error: error.message });
  }
};

/**
 * @desc    Get single recipe by ID
 * @route   GET /api/recipes/:id
 * @access  Public
 */
const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('owner', 'displayName photoURL')
      .populate('ratings.userId', 'displayName');

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    res.status(200).json(recipe);
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Could not fetch recipe', error: error.message });
  }
};

/**
 * @desc    Create a new recipe
 * @route   POST /api/recipes
 * @access  Private (Requires JWT)
 */
const createRecipe = async (req, res) => {
  try {
    const { title, description, ingredients, steps, prepTime, category, type, imageUrl, nutrition } = req.body;

    const recipe = new Recipe({
      title,
      description,
      ingredients,
      steps,
      prepTime,
      category,
      type,
      imageUrl,
      nutrition,
      owner: req.user._id, // Set the owner to the currently logged in user
    });

    const createdRecipe = await recipe.save();
    
    // Populate owner details before sending back
    await createdRecipe.populate('owner', 'displayName photoURL');

    res.status(201).json(createdRecipe);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create recipe', error: error.message });
  }
};

/**
 * @desc    Update a recipe
 * @route   PUT /api/recipes/:id
 * @access  Private (Requires JWT, must be owner)
 */
const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if the user making the request is the owner of the recipe
    if (recipe.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this recipe' });
    }

    // Update the recipe with the new data from req.body
    // Only update fields that are provided
    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true } // Return the updated document and run schema validation
    ).populate('owner', 'displayName photoURL');

    res.status(200).json(updatedRecipe);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update recipe', error: error.message });
  }
};

/**
 * @desc    Delete a recipe
 * @route   DELETE /api/recipes/:id
 * @access  Private (Requires JWT, must be owner)
 */
const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if the user making the request is the owner of the recipe
    if (recipe.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this recipe' });
    }

    await recipe.deleteOne();

    res.status(200).json({ message: 'Recipe removed' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete recipe', error: error.message });
  }
};

/**
 * @desc    Search recipes by title or ingredients
 * @route   GET /api/recipes/search?q=query
 * @access  Public
 */
const searchRecipes = async (req, res) => {
  try {
    const query = req.query.q;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Use MongoDB text search or regex
    // We are using regex here to allow partial word matches (e.g., "chi" matches "chicken")
    const searchRegex = new RegExp(query, 'i'); // 'i' for case-insensitive

    const recipes = await Recipe.find({
      $or: [
        { title: searchRegex },
        // For ingredients (array of strings), regex works directly on the array elements
        { ingredients: searchRegex }
      ]
    }).populate('owner', 'displayName photoURL');

    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

/**
 * @desc    Filter recipes by category, type, and max prep time
 * @route   GET /api/recipes/filter
 * @access  Public
 */
const filterRecipes = async (req, res) => {
  try {
    const { category, type, maxTime } = req.query;
    
    let filterQuery = {};

    if (category) {
      filterQuery.category = category;
    }
    
    if (type) {
      filterQuery.type = type;
    }
    
    if (maxTime) {
      filterQuery.prepTime = { $lte: parseInt(maxTime) };
    }

    const recipes = await Recipe.find(filterQuery)
      .populate('owner', 'displayName photoURL')
      .sort({ createdAt: -1 });

    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: 'Filtering failed', error: error.message });
  }
};

/**
 * @desc    Rate a recipe
 * @route   POST /api/recipes/rate/:id
 * @access  Private (Requires JWT)
 */
const rateRecipe = async (req, res) => {
  try {
    const { value } = req.body;
    const recipeId = req.params.id;
    const userId = req.user._id;

    if (!value || value < 1 || value > 5) {
      return res.status(400).json({ message: 'Please provide a valid rating between 1 and 5' });
    }

    const recipe = await Recipe.findById(recipeId);

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }

    // Check if user has already rated
    const existingRatingIndex = recipe.ratings.findIndex(
      (r) => r.userId.toString() === userId.toString()
    );

    if (existingRatingIndex >= 0) {
      // Update existing rating
      recipe.ratings[existingRatingIndex].value = value;
    } else {
      // Add new rating
      recipe.ratings.push({ userId, value });
    }

    // Calculate new average rating
    const totalRating = recipe.ratings.reduce((acc, curr) => acc + curr.value, 0);
    recipe.averageRating = totalRating / recipe.ratings.length;

    await recipe.save();

    res.status(200).json({ 
      message: 'Rating submitted successfully', 
      averageRating: recipe.averageRating,
      ratings: recipe.ratings
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit rating', error: error.message });
  }
};

module.exports = {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  filterRecipes,
  rateRecipe,
};
