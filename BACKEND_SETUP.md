# Backend API Setup Guide

## Overview

Your OneUp Sportz app needs a backend API for:
1. **Stripe Payment Processing** - Create checkout sessions securely
2. **Email Notifications** - Send booking confirmations
3. **Webhooks** - Handle Stripe payment confirmations
4. **Data Validation** - Server-side validation before database writes

## Option 1: Firebase Functions (Recommended)

### Setup Steps:

1. **Install Firebase CLI**:
```bash
npm install -g firebase-tools
firebase login
```

2. **Initialize Functions**:
```bash
firebase init functions
# Select TypeScript or JavaScript
# Install dependencies
```

3. **Add Stripe Secret Key to Firebase Config**:
```bash
firebase functions:config:set stripe.secret_key="sk_test_YOUR_SECRET_KEY"
```

4. **Create Function Files** (see `/functions` folder):
- `createCheckoutSession.js` - Create Stripe checkout
- `handleWebhook.js` - Process Stripe webhooks
- `sendEmail.js` - Send confirmation emails

5. **Deploy**:
```bash
firebase deploy --only functions
```

### Cost:
- **Free tier**: 125K invocations/month, 40K GB-seconds
- **Pricing**: $0.40 per million invocations after free tier

---

## Option 2: Vercel Serverless Functions

### Setup Steps:

1. **Create `/api` folder** in your project root

2. **Add API routes**:
```
/api
  /create-checkout-session.js
  /webhooks/stripe.js
  /send-email.js
```

3. **Deploy to Vercel**:
```bash
npm i -g vercel
vercel login
vercel
```

4. **Add Environment Variables** in Vercel Dashboard:
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
SENDGRID_API_KEY=SG....
```

### Cost:
- **Free tier**: 100 GB-hours/month
- **Pricing**: Generous free tier, $20/month Pro if needed

---

## Option 3: Custom Node.js Backend

### Setup Steps:

1. **Create Express Server**:
```bash
mkdir backend
cd backend
npm init -y
npm install express stripe nodemailer cors dotenv
```

2. **Create server**:
```javascript
// server.js
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(express.json());

app.post('/api/create-checkout-session', async (req, res) => {
  // Create Stripe checkout session
});

app.listen(3001, () => console.log('Server running on port 3001'));
```

3. **Deploy** to:
- Heroku (free tier available)
- Railway (generous free tier)
- DigitalOcean App Platform ($5/month)

---

## API Endpoints Required

### 1. Create Checkout Session
```
POST /api/create-checkout-session

Body: {
  bookingData: {...},
  amount: 150.00,
  customerEmail: "user@example.com"
}

Response: {
  sessionId: "cs_...",
  url: "https://checkout.stripe.com/..."
}
```

### 2. Stripe Webhook Handler
```
POST /api/webhooks/stripe

Headers: {
  stripe-signature: "..."
}

Body: Stripe event object

Process events:
- payment_intent.succeeded
- payment_intent.payment_failed
- checkout.session.completed
```

### 3. Send Email
```
POST /api/send-email

Body: {
  to: "user@example.com",
  template: "booking-confirmation",
  data: {...}
}

Response: {
  success: true,
  messageId: "..."
}
```

---

## Security Best Practices

### 1. API Key Management
- ✅ Store secret keys in environment variables
- ✅ Never commit keys to git
- ✅ Use different keys for test/production
- ❌ Never send secret keys to client

### 2. Request Validation
```javascript
// Validate all incoming requests
function validateBookingRequest(data) {
  if (!data.mountain) throw new Error('Mountain required');
  if (!data.dates || data.dates.length === 0) throw new Error('Dates required');
  if (data.bikes < 1) throw new Error('At least one bike required');
  return true;
}
```

### 3. CORS Configuration
```javascript
// Allow only your frontend domain
app.use(cors({
  origin: 'https://your-app.vercel.app',
  credentials: true
}));
```

### 4. Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## Email Service Options

### SendGrid (Recommended)
- **Free tier**: 100 emails/day
- **Pricing**: $15/month for 40K emails
- **Setup**: 10 minutes
```bash
npm install @sendgrid/mail
```

### Mailgun
- **Free tier**: 5,000 emails/month
- **Pricing**: $35/month for 50K emails

### Amazon SES
- **Free tier**: 62,000 emails/month (if deployed on AWS)
- **Pricing**: $0.10 per 1,000 emails

### Resend (Easiest)
- **Free tier**: 3,000 emails/month
- **Great DX**: Simple API, modern
```bash
npm install resend
```

---

## Implementation Priority

### Phase 1 (MVP - 2-3 hours):
1. ✅ Create Stripe checkout session endpoint
2. ✅ Handle successful payments
3. ✅ Basic email confirmation

### Phase 2 (Production - 4-5 hours):
4. ✅ Webhook handling
5. ✅ Error handling and logging
6. ✅ Email templates
7. ✅ Rate limiting

### Phase 3 (Enterprise - 2-3 hours):
8. ✅ Payment retries
9. ✅ Refund handling
10. ✅ Advanced analytics
11. ✅ Monitoring and alerts

---

## Quick Start Recommendation

**For fastest deployment**: Use **Vercel + SendGrid**

1. Create `/api` folder in your project
2. Add Stripe checkout function
3. Deploy to Vercel (1 command)
4. Add SendGrid for emails
5. **Total time: ~2 hours**

---

## Example: Vercel Serverless Function

```javascript
// /api/create-checkout-session.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { bookingData, amount, customerEmail } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${bookingData.bikes} Bike(s) at ${bookingData.mountain}`,
            description: `Dates: ${bookingData.dates.join(', ')}`
          },
          unit_amount: Math.round(amount * 100) // Convert to cents
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `${req.headers.origin}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin}/booking`,
      customer_email: customerEmail,
      metadata: {
        bookingId: bookingData.id,
        mountain: bookingData.mountain,
        bikes: bookingData.bikes.toString()
      }
    });

    res.status(200).json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: error.message });
  }
}
```

---

## Next Steps

1. Choose your backend platform (Vercel recommended)
2. Set up Stripe checkout endpoint
3. Add webhook handler
4. Configure email service
5. Update frontend to use real API
6. Test thoroughly
7. Deploy to production

**Need help with implementation? Let me know which option you'd like to use!**
