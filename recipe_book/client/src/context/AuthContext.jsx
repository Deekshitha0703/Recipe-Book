import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Backend user data
  const [firebaseUser, setFirebaseUser] = useState(null); // Firebase user data
  const [loading, setLoading] = useState(true);

  // Helper function to sync Firebase auth with our backend
  const syncUserWithBackend = async (fbUser) => {
    try {
      if (!fbUser) {
        setUser(null);
        localStorage.removeItem('backendToken');
        return;
      }

      // Get Firebase ID token
      const idToken = await fbUser.getIdToken();
      
      // Send token to our backend
      const response = await api.post('/auth/firebase-login', { idToken });
      
      // Store our backend's JWT
      localStorage.setItem('backendToken', response.data.token);
      
      // Update local state with user info from backend
      setUser({
        _id: response.data._id,
        displayName: response.data.displayName,
        email: response.data.email,
        photoURL: response.data.photoURL,
      });
    } catch (error) {
      console.error('Error syncing user with backend:', error);
      setUser(null);
      localStorage.removeItem('backendToken');
    }
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setFirebaseUser(currentUser);
      await syncUserWithBackend(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Authentication methods
  const signup = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = () => {
    return signInWithPopup(auth, googleProvider);
  };

  const logout = () => {
    return signOut(auth).then(() => {
      setUser(null);
      localStorage.removeItem('backendToken');
    });
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const value = {
    user,
    firebaseUser,
    loading,
    signup,
    login,
    loginWithGoogle,
    logout,
    resetPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
