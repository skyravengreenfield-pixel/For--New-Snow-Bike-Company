/**
 * Analytics Service
 * Tracks user events and behaviors using Firebase Analytics
 */

import { logEvent, setUserProperties } from 'firebase/analytics';
import { analytics } from '../firebase';

/**
 * Track page views
 */
export const trackPageView = (pageName) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'page_view', {
      page_title: pageName,
      page_location: window.location.href,
      page_path: window.location.pathname
    });
    console.log('📊 Page view:', pageName);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track booking events
 */
export const trackBookingStarted = (bookingData) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'begin_checkout', {
      currency: 'USD',
      value: bookingData.totalAmount / 100,
      items: [{
        item_id: `${bookingData.mountain}-${bookingData.dates[0]}`,
        item_name: `${bookingData.mountain} Bike Rental`,
        item_category: 'Bike Rental',
        quantity: bookingData.bikes,
        price: bookingData.totalAmount / 100
      }]
    });
    console.log('📊 Booking started:', bookingData.mountain);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackBookingCompleted = (bookingData) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'purchase', {
      transaction_id: bookingData.bookingId,
      value: bookingData.amountPaid / 100,
      currency: 'USD',
      items: [{
        item_id: `${bookingData.mountain}-${bookingData.dates[0]}`,
        item_name: `${bookingData.mountain} Bike Rental`,
        item_category: 'Bike Rental',
        quantity: bookingData.bikes,
        price: bookingData.amountPaid / 100
      }]
    });
    console.log('📊 Booking completed:', bookingData.bookingId);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackBookingCancelled = (bookingId, reason) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'refund', {
      transaction_id: bookingId,
      reason: reason || 'user_cancelled'
    });
    console.log('📊 Booking cancelled:', bookingId);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track payment events
 */
export const trackPaymentStarted = (amount, mountain) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'add_payment_info', {
      currency: 'USD',
      value: amount / 100,
      payment_type: 'stripe',
      mountain: mountain
    });
    console.log('📊 Payment started:', amount);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackPaymentSuccess = (paymentId, amount) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'payment_success', {
      payment_id: paymentId,
      value: amount / 100,
      currency: 'USD'
    });
    console.log('📊 Payment success:', paymentId);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackPaymentFailed = (error) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'payment_failed', {
      error_message: error?.message || 'Unknown error'
    });
    console.log('📊 Payment failed:', error);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track user authentication
 */
export const trackSignUp = (method) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'sign_up', {
      method: method || 'email'
    });
    console.log('📊 User signed up');
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackLogin = (method) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'login', {
      method: method || 'email'
    });
    console.log('📊 User logged in');
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackLogout = () => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'logout');
    console.log('📊 User logged out');
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track user properties
 */
export const setUserRole = (role) => {
  if (!analytics) return;
  
  try {
    setUserProperties(analytics, {
      user_role: role
    });
    console.log('📊 User role set:', role);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const setUserMountainPreference = (mountain) => {
  if (!analytics) return;
  
  try {
    setUserProperties(analytics, {
      preferred_mountain: mountain
    });
    console.log('📊 Mountain preference set:', mountain);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track season pass
 */
export const trackSeasonPassPurchase = (amount) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'season_pass_purchase', {
      value: amount / 100,
      currency: 'USD',
      item_category: 'Season Pass'
    });
    console.log('📊 Season pass purchased');
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track waiver signing
 */
export const trackWaiverSigned = () => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'waiver_signed');
    console.log('📊 Waiver signed');
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track referral code usage
 */
export const trackReferralCodeUsed = (code, type) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'referral_code_used', {
      referral_code: code,
      referral_type: type
    });
    console.log('📊 Referral code used:', code);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track search and filters
 */
export const trackSearch = (searchTerm, category) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'search', {
      search_term: searchTerm,
      category: category
    });
    console.log('📊 Search:', searchTerm);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track errors
 */
export const trackError = (errorMessage, context) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'error', {
      error_message: errorMessage,
      context: context,
      page: window.location.pathname
    });
    console.log('📊 Error tracked:', errorMessage);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track engagement
 */
export const trackButtonClick = (buttonName, location) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'button_click', {
      button_name: buttonName,
      location: location
    });
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackFeatureUsed = (featureName) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'feature_used', {
      feature_name: featureName
    });
    console.log('📊 Feature used:', featureName);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

/**
 * Track ride/speed events
 */
export const trackRideStarted = () => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'ride_started', {
      timestamp: new Date().toISOString()
    });
    console.log('📊 Ride started');
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackRideCompleted = (rideData) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'ride_completed', {
      top_speed: rideData.topSpeed,
      distance: rideData.distance,
      duration: rideData.duration,
      mountain: rideData.mountain,
      timestamp: new Date().toISOString()
    });
    console.log('📊 Ride completed:', rideData);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};

export const trackSpeedMilestone = (speed) => {
  if (!analytics) return;
  
  try {
    logEvent(analytics, 'speed_milestone', {
      speed: speed,
      milestone: Math.floor(speed / 10) * 10 // Round to nearest 10
    });
    console.log('📊 Speed milestone:', speed);
  } catch (error) {
    console.error('Analytics error:', error);
  }
};
