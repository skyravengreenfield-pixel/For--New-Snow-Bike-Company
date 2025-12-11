/**
 * Error Handling Utilities
 * Provides user-friendly error messages and logging
 */

// Error types
export const ERROR_TYPES = {
  NETWORK: 'network',
  AUTH: 'auth',
  PAYMENT: 'payment',
  DATABASE: 'database',
  VALIDATION: 'validation',
  PERMISSION: 'permission'
};

/**
 * Convert Firebase/Stripe errors to user-friendly messages
 */
export function getUserFriendlyError(error, context = '') {
  const errorCode = error.code || error.message || '';
  const errorMessage = error.message || error.toString();
  
  // Firebase Auth errors
  if (errorCode.includes('auth/')) {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Try logging in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-not-found':
        return 'No account found with this email.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please try again later.';
      default:
        return 'Authentication failed. Please try again.';
    }
  }
  
  // Firebase Firestore errors
  if (errorCode.includes('permission-denied')) {
    return 'You don\'t have permission to perform this action.';
  }
  
  if (errorCode.includes('unavailable')) {
    return 'Service temporarily unavailable. Please try again.';
  }
  
  // Network errors
  if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
    return 'Connection error. Please check your internet and try again.';
  }
  
  // Stripe errors
  if (errorCode.includes('card') || errorCode.includes('payment')) {
    switch (errorCode) {
      case 'card_declined':
        return 'Your card was declined. Please try a different payment method.';
      case 'insufficient_funds':
        return 'Insufficient funds. Please use a different card.';
      case 'expired_card':
        return 'Your card has expired. Please use a different card.';
      case 'incorrect_cvc':
        return 'Incorrect security code (CVC). Please check and try again.';
      default:
        return 'Payment failed. Please try a different payment method.';
    }
  }
  
  // Generic fallback
  if (context) {
    return `Failed to ${context}. Please try again.`;
  }
  
  return 'Something went wrong. Please try again.';
}

/**
 * Log errors for debugging (in production, send to error tracking service)
 */
export function logError(error, context = '', additionalData = {}) {
  const errorInfo = {
    message: error.message || error.toString(),
    code: error.code || 'unknown',
    context,
    timestamp: new Date().toISOString(),
    ...additionalData
  };
  
  // In development, log to console
  if (import.meta.env.DEV) {
    console.error('❌ Error:', errorInfo);
    console.error('Stack:', error.stack);
  }
  
  // In production, you would send to a service like:
  // - Sentry
  // - LogRocket
  // - Firebase Crashlytics
  // - Custom error tracking endpoint
  
  // Example:
  // if (import.meta.env.PROD) {
  //   fetch('/api/log-error', {
  //     method: 'POST',
  //     body: JSON.stringify(errorInfo)
  //   });
  // }
  
  return errorInfo;
}

/**
 * Async error handler wrapper
 */
export async function handleAsync(promise, context = '') {
  try {
    const result = await promise;
    return { success: true, data: result, error: null };
  } catch (error) {
    logError(error, context);
    const userMessage = getUserFriendlyError(error, context);
    return { success: false, data: null, error: userMessage };
  }
}

/**
 * Validation error messages
 */
export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  INVALID_DATE: 'Please select a valid date.',
  PASSWORD_TOO_SHORT: 'Password must be at least 6 characters.',
  PASSWORDS_DONT_MATCH: 'Passwords do not match.',
  INVALID_REFERRAL_CODE: 'Invalid referral code.',
  NO_DATES_SELECTED: 'Please select at least one date.',
  NO_BIKES_AVAILABLE: 'No bikes available for selected dates.',
  WAIVER_REQUIRED: 'All riders must sign a waiver before booking.',
  INVALID_BIKE_COUNT: 'Please select at least one bike.'
};

/**
 * Check if error is recoverable
 */
export function isRecoverableError(error) {
  const errorCode = error.code || error.message || '';
  
  // Network errors are recoverable (user can retry)
  if (errorCode.includes('network') || errorCode.includes('unavailable')) {
    return true;
  }
  
  // Auth errors requiring re-login
  if (errorCode.includes('auth/requires-recent-login')) {
    return false;
  }
  
  // Most other errors are recoverable
  return true;
}

/**
 * Get retry suggestion for error
 */
export function getRetrySuggestion(error) {
  const errorCode = error.code || error.message || '';
  
  if (errorCode.includes('network')) {
    return 'Check your internet connection and try again.';
  }
  
  if (errorCode.includes('payment') || errorCode.includes('card')) {
    return 'Try a different payment method or contact your bank.';
  }
  
  if (errorCode.includes('permission')) {
    return 'You may need to log out and log back in.';
  }
  
  return 'Please try again in a few moments.';
}
