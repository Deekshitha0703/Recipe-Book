/**
 * Firebase Admin SDK Configuration
 * 
 * This module initializes the Firebase Admin SDK which is used on the
 * server-side to verify Firebase ID tokens sent from the client.
 * 
 * The Admin SDK requires a service account credential to authenticate
 * with Firebase services.
 */

const admin = require('firebase-admin');

// Initialize Firebase Admin with service account credentials from .env
// These credentials come from: Firebase Console > Project Settings > Service Accounts
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    // The private key comes as a string with escaped newlines in .env
    // We need to replace the escaped \n with actual newline characters
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  }),
});

module.exports = admin;
