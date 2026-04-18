/**
 * Recipe Model
 * 
 * Represents a recipe in the application. Each recipe belongs to a user
 * (the owner) and can be rated by other users.
 * 
 * The ratings array stores individual ratings from users, and the
 * averageRating is a computed field for quick access.
 */

const mongoose = require('mongoose');

// Sub-schema for individual ratings
const ratingSchema = new mongoose.Schema(
  {
    // Reference to the user who gave this rating
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Rating value (1-5 stars)
    value: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  { _id: false } // Don't create separate IDs for ratings
);

const recipeSchema = new mongoose.Schema(
  {
    // Recipe title
    title: {
      type: String,
      required: [true, 'Recipe title is required'],
      trim: true,
    },

    // Description of the recipe
    description: {
      type: String,
      default: '',
    },

    // List of ingredients needed
    ingredients: {
      type: [String],
      required: [true, 'At least one ingredient is required'],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'At least one ingredient is required',
      },
    },

    // Step-by-step cooking instructions
    steps: {
      type: String,
      required: [true, 'Cooking steps are required'],
    },

    // Preparation time in minutes
    prepTime: {
      type: Number,
      required: [true, 'Preparation time is required'],
      min: 1,
    },

    // Recipe category
    category: {
      type: String,
      required: true,
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts', 'Drinks', 'Healthy'],
      default: 'Lunch',
    },

    // Vegetarian or Non-Vegetarian
    type: {
      type: String,
      enum: ['veg', 'non-veg'],
      default: 'veg',
    },

    // URL to the recipe image (stored in Firebase Storage)
    imageUrl: {
      type: String,
      default: '',
    },

    // Reference to the user who created this recipe
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Nutritional information (optional)
    nutrition: {
      calories: { type: Number, default: 0 },
      carbs: { type: Number, default: 0 },
      protein: { type: Number, default: 0 },
      fat: { type: Number, default: 0 },
    },

    // Array of individual user ratings
    ratings: [ratingSchema],

    // Pre-computed average rating for quick access
    averageRating: {
      type: Number,
      default: 0,
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Create text index for search functionality
recipeSchema.index({ title: 'text', ingredients: 'text' });

module.exports = mongoose.model('Recipe', recipeSchema);
