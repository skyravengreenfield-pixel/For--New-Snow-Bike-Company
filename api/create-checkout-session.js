// Vercel Serverless Function: Create Stripe Checkout Session
// Path: /api/create-checkout-session.js

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { bookingData, amount, customerEmail } = req.body;

    // Validation
    if (!bookingData || !amount || !customerEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${bookingData.bikes} Bike Rental${bookingData.bikes > 1 ? 's' : ''} - ${bookingData.mountain}`,
            description: `${bookingData.dates.length} day${bookingData.dates.length > 1 ? 's' : ''}: ${bookingData.dates.slice(0, 3).join(', ')}${bookingData.dates.length > 3 ? '...' : ''}`,
            images: ['https://your-domain.com/bike-image.jpg'] // Optional: Add your bike image
          },
          unit_amount: Math.round(amount * 100) // Convert dollars to cents
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `${req.headers.origin || 'http://localhost:3000'}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin || 'http://localhost:3000'}/booking`,
      customer_email: customerEmail,
      metadata: {
        bookingMountain: bookingData.mountain,
        bookingBikes: bookingData.bikes.toString(),
        bookingDates: bookingData.dates.join(','),
        userId: bookingData.userId || '',
        referralCode: bookingData.referralCode || ''
      }
    });

    console.log('✅ Checkout session created:', session.id);

    return res.status(200).json({
      sessionId: session.id,
      url: session.url
    });

  } catch (error) {
    console.error('❌ Stripe checkout error:', error);
    return res.status(500).json({
      error: 'Failed to create checkout session',
      message: error.message
    });
  }
};
