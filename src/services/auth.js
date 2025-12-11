import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult
} from 'firebase/auth';
import { auth } from '../firebase';
import { createUser, getUser } from './database';

// ============================================
// AUTHENTICATION
// ============================================

export const registerUser = async (email, password, displayName, role = 'rider', additionalData = {}) => {
  try {
    // Create authentication account
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name
    await updateProfile(user, { displayName });

    // Create user document in Firestore
    await createUser(user.uid, {
      email,
      displayName,
      role, // 'rider', 'partner', or 'admin'
      phone: additionalData.phone || '',
      waiversSigned: [],
      seasonPass: additionalData.seasonPass || null,
      ...additionalData
    });

    return { success: true, user };
  } catch (error) {
    console.error('Error registering user:', error);
    return { success: false, error: error.message };
  }
};

export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Fetch user data from Firestore
    const userData = await getUser(user.uid);
    
    return { success: true, user, userData: userData.data };
  } catch (error) {
    console.error('Error logging in:', error);
    return { success: false, error: error.message };
  }
};

// Google Sign-In with Redirect (popup-blocker proof)
export const signInWithGoogle = async () => {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account'
    });
    
    console.log('🔵 Initiating Google sign-in redirect...');
    
    // Use redirect instead of popup to avoid popup blockers
    await signInWithRedirect(auth, provider);
    // Note: The page will redirect and come back. Handle result with handleGoogleRedirect()
    return { success: true };
  } catch (error) {
    console.error('❌ Error with Google sign-in:', error);
    
    // Provide user-friendly error messages
    let errorMessage = 'Google sign-in failed';
    
    if (error.code === 'auth/operation-not-allowed') {
      errorMessage = 'Google sign-in is not enabled. Please contact support or use email/password.';
    } else if (error.code === 'auth/unauthorized-domain') {
      errorMessage = 'This domain is not authorized for Google sign-in.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return { success: false, error: errorMessage };
  }
};

// Handle Google Sign-In redirect result (call this on app initialization)
export const handleGoogleRedirect = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      const user = result.user;
      
      // Check if user document exists, if not create it
      const existingUser = await getUser(user.uid);
      if (!existingUser.success) {
        // Create user document for new Google sign-in
        await createUser(user.uid, {
          email: user.email,
          displayName: user.displayName || user.email.split('@')[0],
          role: 'rider',
          phone: user.phoneNumber || '',
          waiversSigned: [],
          seasonPass: null,
          photoURL: user.photoURL || null
        });
      }
      
      return { success: true, user };
    }
    return { success: true, user: null }; // No redirect happened
  } catch (error) {
    console.error('Error handling Google redirect:', error);
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error('Error logging out:', error);
    return { success: false, error: error.message };
  }
};

export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    console.error('Error sending password reset:', error);
    return { success: false, error: error.message };
  }
};

export const getCurrentUser = () => {
  return auth.currentUser;
};

export const observeAuthState = (callback) => {
  return onAuthStateChanged(auth, callback);
};
