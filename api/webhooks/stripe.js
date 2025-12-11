// Vercel Serverless Function: Handle Stripe Webhooks
// Path: /api/webhooks/stripe.js

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

// Initialize Firebase Admin (only once)
if (!global.firebaseAdmin) {
  global.firebaseAdmin = initializeApp({
    credential: require('firebase-admin').credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
    })
  });
}

const db = getFirestore();

// Disable body parsing (Stripe needs raw body for signature verification)
export const config = {
  api: {
    bodyParser: false
  }
};

// Helper to get raw body
async function getRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('❌ Webhook secret not configured');
    return res.status(500).json({ error: 'Webhook not configured' });
  }

  try {
    // Get raw body for signature verification
    const rawBody = await getRawBody(req);

    // Verify webhook signature
    const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);

    console.log('📥 Webhook received:', event.type);

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        console.log('✅ Payment successful:', session.id);

        // Update booking in Firebase with payment confirmation
        const bookingRef = db.collection('bookings').doc(session.metadata.bookingId);
        await bookingRef.update({
          paymentStatus: 'paid',
          paymentConfirmedAt: new Date().toISOString(),
          stripeSessionId: session.id,
          stripePaymentIntentId: session.payment_intent
        });

        // Send confirmation email via backend API
        try {
          const booking = (await bookingRef.get()).data();
          await fetch(`${process.env.FRONTEND_URL}/api/send-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: session.customer_email || booking.userEmail,
              templateType: 'booking-confirmation',
              data: {
                customerName: booking.userName,
                bookingId: session.metadata.bookingId,
                mountain: booking.mountain,
                dates: booking.dates,
                bikes: booking.bikes,
                totalAmount: `$${(session.amount_total / 100).toFixed(2)}`
              }
            })
          });
          console.log('📧 Confirmation email sent to:', session.customer_email || booking.userEmail);
        } catch (emailError) {
          console.error('❌ Failed to send email:', emailError);
          // Don't fail the webhook if email fails
        }

        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        console.log('💰 Payment intent succeeded:', paymentIntent.id);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        console.log('❌ Payment failed:', paymentIntent.id);

        // Update booking status to failed
        if (paymentIntent.metadata.bookingId) {
          const bookingRef = db.collection('bookings').doc(paymentIntent.metadata.bookingId);
          await bookingRef.update({
            paymentStatus: 'failed',
            paymentError: paymentIntent.last_payment_error?.message || 'Payment failed'
          });
        }

        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        console.log('💸 Refund processed:', charge.id);

        // Handle refund logic here
        // Update booking status, notify user, etc.

        break;
      }

      default:
        console.log(`⚠️ Unhandled event type: ${event.type}`);
    }

    return res.status(200).json({ received: true });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    return res.status(400).json({
      error: 'Webhook error',
      message: error.message
    });
  }
};
