/**
 * Payment Service
 * Handles Stripe payment processing and commission calculations
 */

// Pricing configuration
export const PRICING = {
  bikePerDay: 50,
  helmetPerDay: 10,
  bootsPerDay: 15,
  seasonPassDiscount: 0.20, // 20% off
  partnerCommission: 0.15,  // 15%
  employeeCommission: 0.10, // 10%
};

/**
 * Calculate total cost for a booking
 * @param {Object} bookingData - Booking details
 * @returns {Object} Cost breakdown
 */
export function calculateBookingCost(bookingData) {
  const { bikes, dates, gearSelections, isSeasonPass } = bookingData;
  
  const numDays = dates?.length || 1;
  const numBikes = bikes || 1;
  
  // Calculate bike cost with season pass logic
  let bikeTotal;
  let discount = 0;
  if (isSeasonPass) {
    // First bike is free, additional bikes are $100/day (was $125/day)
    const additionalBikes = Math.max(0, numBikes - 1);
    bikeTotal = additionalBikes * 100 * numDays;
    // Track discount from free first bike + reduced price on additional
    const normalBikeCost = numBikes * 125 * numDays;
    discount = normalBikeCost - bikeTotal;
  } else {
    // All bikes are $125/day
    bikeTotal = numBikes * 125 * numDays;
  }
  
  // Gear costs ($20/day per item)
  let gearTotal = 0;
  if (gearSelections && Array.isArray(gearSelections)) {
    gearSelections.forEach(gear => {
      if (gear.helmet && gear.helmet !== 'None') {
        gearTotal += 20 * numDays;
      }
      if (gear.boots && gear.boots !== 'None') {
        gearTotal += 20 * numDays;
      }
    });
  }
  
  const subtotal = bikeTotal + gearTotal + discount; // Add discount back for subtotal display
  const total = bikeTotal + gearTotal;
  
  return {
    bikeTotal: Math.round(bikeTotal * 100), // Convert to cents
    gearTotal: Math.round(gearTotal * 100), // Convert to cents
    subtotal: Math.round(subtotal * 100), // Convert to cents
    discount: Math.round(discount * 100), // Convert to cents
    total: Math.round(total * 100), // Convert to cents for Stripe
    numDays,
    numBikes
  };
}

/**
 * Calculate commission for a referral
 * @param {number} bookingTotal - Total booking amount
 * @param {string} referralType - 'employee' or 'partner'
 * @returns {number} Commission amount
 */
export function calculateCommission(bookingTotal, referralType) {
  const rate = referralType === 'partner' 
    ? PRICING.partnerCommission 
    : PRICING.employeeCommission;
  
  return Math.round(bookingTotal * rate * 100) / 100;
}

/**
 * Create a payment intent (would be backend in production)
 * For now, this is a client-side simulation
 * In production, this should be an API call to your backend
 */
export async function createPaymentIntent(amount, bookingData) {
  // In production, you would call your backend API:
  // const response = await fetch('/api/create-payment-intent', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ amount, bookingData })
  // });
  // return response.json();
  
  // For now, return mock data for testing
  // In test mode, Stripe Checkout will handle the actual payment
  return {
    clientSecret: 'mock_client_secret',
    amount,
    currency: 'usd'
  };
}

/**
 * Format price for display
 * @param {number} amount - Amount in dollars
 * @returns {string} Formatted price
 */
export function formatPrice(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount / 100); // Convert cents to dollars
}

/**
 * Create Stripe Checkout session (simplified for demo)
 * In production, this would create a real Checkout session via backend
 */
export async function createCheckoutSession(bookingData, pricing) {
  // This would normally be a backend API call
  // For now, we'll handle checkout directly in the component
  
  return {
    success: true,
    sessionId: 'mock_session_' + Date.now()
  };
}

/**
 * Process successful payment
 * Updates booking status and records commission
 */
export async function processSuccessfulPayment(bookingId, paymentDetails) {
  const { amount, referralCode, referralType } = paymentDetails;
  
  // Calculate commission if there's a referral
  const commission = referralCode 
    ? calculateCommission(amount, referralType)
    : 0;
  
  return {
    success: true,
    bookingId,
    amountPaid: amount,
    commission,
    referralCode,
    timestamp: new Date().toISOString()
  };
}

/**
 * Validate payment before processing
 */
export function validatePaymentData(bookingData) {
  const errors = [];
  
  if (!bookingData.mountain) {
    errors.push('Mountain selection required');
  }
  
  if (!bookingData.dates || bookingData.dates.length === 0) {
    errors.push('At least one date required');
  }
  
  if (!bookingData.bikes || bookingData.bikes < 1) {
    errors.push('At least one bike required');
  }
  
  if (!bookingData.userName || !bookingData.userEmail) {
    errors.push('User information required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
