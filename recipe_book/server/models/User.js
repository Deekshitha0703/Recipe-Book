/**
 * User Model
 * 
 * Represents a user in the application. Each user is linked to their
 * Firebase Authentication account via the firebaseUid field.
 * The favorites array stores references to Recipe documents.
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // Firebase UID - links this user to their Firebase Auth account
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // User's email address (from Firebase Auth)
    email: {
      type: String,
      required: true,
      unique: true,
    },

    // User's display name
    displayName: {
      type: String,
      default: 'Recipe Lover',
    },

    // URL to user's profile photo
    photoURL: {
      type: String,
      default: '',
    },

    // Array of Recipe IDs that the user has favorited
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe',
      },
    ],
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
