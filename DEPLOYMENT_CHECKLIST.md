# Production Deployment Checklist

## ✅ Pre-Deployment (Completed)

### Code Implementation
- [x] Firebase Firestore integration (reads and writes)
- [x] Firebase Authentication with persistence
- [x] Stripe payment processing (test mode)
- [x] Backend API (3 Vercel serverless functions)
- [x] Error handling system
- [x] Toast notifications
- [x] Email service with HTML templates
- [x] Git commit: bc75558

### Backend API Files
- [x] `/api/create-checkout-session.js` - Stripe checkout session creation
- [x] `/api/webhooks/stripe.js` - Payment webhook handler
- [x] `/api/send-email.js` - SendGrid email sending
- [x] `/vercel.json` - Deployment configuration

---

## 🚀 Deployment Steps

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Login to Vercel
```bash
vercel login
```

### Step 3: Deploy to Vercel
```bash
# Initial deployment (test environment)
vercel

# Production deployment
vercel --prod
```

---

## 🔐 Environment Variables Setup

### Required Variables (Add to Vercel Dashboard)

Navigate to: **Vercel Project → Settings → Environment Variables**

#### Firebase Configuration
```
VITE_FIREBASE_API_KEY=AIzaSyCJeqd5BvYFWdPUeiqOgCMOPBKs8iZn8w8
VITE_FIREBASE_AUTH_DOMAIN=oneup-inventory.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=oneup-inventory
VITE_FIREBASE_STORAGE_BUCKET=oneup-inventory.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=672768851226
VITE_FIREBASE_APP_ID=1:672768851226:web:9b5afd01a7ff32c7ff67e2
VITE_FIREBASE_MEASUREMENT_ID=G-NQZRZYHXD0
```

#### Stripe Configuration
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51SbuVxKPmSE60AQTxdQ...
STRIPE_SECRET_KEY=[Get from Stripe Dashboard - Keep Secret!]
STRIPE_WEBHOOK_SECRET=[Configure after deployment - see Step 4]
```

#### Email Configuration
```
SENDGRID_API_KEY=[Get from SendGrid - see Step 5]
SENDGRID_FROM_EMAIL=bookings@oneupsportz.com
SENDGRID_FROM_NAME=OneUp Sportz
```

#### Frontend URL (for CORS and redirects)
```
FRONTEND_URL=https://your-project-name.vercel.app
```

---

## 🔌 Step 4: Configure Stripe Webhooks

### 4.1 Get Your Webhook Endpoint URL
After deploying to Vercel, your webhook URL will be:
```
https://your-project-name.vercel.app/api/webhooks/stripe
```

### 4.2 Add Webhook in Stripe Dashboard
1. Go to [Stripe Dashboard → Developers → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click **"Add endpoint"**
3. Enter your webhook URL: `https://your-project-name.vercel.app/api/webhooks/stripe`
4. Select events to listen to:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Click **"Add endpoint"**

### 4.3 Get Webhook Signing Secret
1. After creating the endpoint, click on it
2. Copy the **Signing secret** (starts with `whsec_...`)
3. Add to Vercel environment variables as `STRIPE_WEBHOOK_SECRET`

### 4.4 Test Webhook
```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Trigger test event
stripe trigger checkout.session.completed
```

---

## 📧 Step 5: Set Up SendGrid

### 5.1 Create SendGrid Account
1. Go to [SendGrid.com](https://sendgrid.com/)
2. Sign up for free account (100 emails/day free)
3. Verify your account

### 5.2 Verify Sender Email
1. Go to **Settings → Sender Authentication**
2. Click **"Verify a Single Sender"**
3. Enter: `bookings@oneupsportz.com` (or your domain email)
4. Check email and click verification link

### 5.3 Create API Key
1. Go to **Settings → API Keys**
2. Click **"Create API Key"**
3. Name: `OneUp Sportz Production`
4. Permissions: **Full Access** (or Mail Send only)
5. Copy API key (starts with `SG.`)
6. Add to Vercel environment variables as `SENDGRID_API_KEY`

### 5.4 Test Email Sending
After deployment, test with:
```javascript
// In browser console on deployed site
fetch('https://your-project-name.vercel.app/api/send-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to: 'test@example.com',
    templateType: 'booking-confirmation',
    data: {
      customerName: 'Test User',
      bookingId: 'TEST123',
      mountain: 'Whistler',
      date: '2024-01-20',
      totalAmount: '$100.00'
    }
  })
})
```

---

## 🧪 Step 6: Testing Production Flow

### 6.1 Authentication Test
- [ ] Register new user
- [ ] Login with valid credentials
- [ ] Logout
- [ ] Refresh page (should stay logged in)
- [ ] Try invalid login (should show error)

### 6.2 Booking Test
- [ ] Select mountain and dates
- [ ] Add bikes and gear
- [ ] Enter rider information
- [ ] Apply referral code (test commission tracking)
- [ ] Submit booking (should save to Firebase)

### 6.3 Payment Test (Use Stripe Test Cards)
- [ ] Click "Pay Now" button
- [ ] Redirected to Stripe Checkout
- [ ] Use test card: `4242 4242 4242 4242`
- [ ] Complete payment
- [ ] Verify redirect back to app
- [ ] Check booking status updated to "paid"
- [ ] Verify payment confirmation email received
- [ ] Check Firebase for booking record

**Stripe Test Cards:**
```
Success: 4242 4242 4242 4242
Decline: 4000 0000 0000 0002
3D Secure: 4000 0025 0000 3155
Expiry: Any future date
CVC: Any 3 digits
ZIP: Any 5 digits
```

### 6.4 Webhook Test
- [ ] Complete payment
- [ ] Check Stripe Dashboard → Events
- [ ] Verify `checkout.session.completed` event sent
- [ ] Check Vercel logs for webhook received
- [ ] Verify booking status updated in Firebase

### 6.5 Email Test
- [ ] Complete booking with payment
- [ ] Check email for booking confirmation
- [ ] Check email for payment receipt
- [ ] Sign digital waiver
- [ ] Check email for waiver confirmation

### 6.6 Error Handling Test
- [ ] Try booking with invalid data (should show error toast)
- [ ] Disconnect internet and try booking (should show network error)
- [ ] Try duplicate booking (should show validation error)
- [ ] Payment failure (use Stripe decline test card)

---

## 🔒 Step 7: Security Review

### Firebase Security Rules
- [ ] Review `/firestore.rules`
- [ ] Test unauthorized access (should be blocked)
- [ ] Test authenticated user can only access their bookings
- [ ] Admins can access all bookings

### API Security
- [ ] Verify CORS configured correctly
- [ ] Test API endpoints require authentication
- [ ] Stripe webhook signature verification working
- [ ] Environment variables not exposed in client

### Rate Limiting (Optional but Recommended)
Consider adding to Vercel serverless functions:
```javascript
// Simple rate limiting
const rateLimit = new Map();
const RATE_LIMIT = 10; // requests per minute

function checkRateLimit(identifier) {
  const now = Date.now();
  const userRequests = rateLimit.get(identifier) || [];
  const recentRequests = userRequests.filter(time => now - time < 60000);
  
  if (recentRequests.length >= RATE_LIMIT) {
    return false;
  }
  
  recentRequests.push(now);
  rateLimit.set(identifier, recentRequests);
  return true;
}
```

---

## 📊 Step 8: Monitoring & Analytics (Optional)

### Vercel Analytics
- [ ] Enable in Vercel Dashboard → Analytics
- [ ] Track page views, performance

### Error Monitoring (Recommended: Sentry)
```bash
npm install @sentry/react @sentry/vite-plugin
```

Add to `src/index.jsx`:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

### Google Analytics (Optional)
Already configured in Firebase: `G-NQZRZYHXD0`

---

## 🎯 Step 9: Go Live Checklist

### Pre-Launch
- [ ] All tests passing
- [ ] No console errors
- [ ] Mobile responsive
- [ ] Fast page load (< 3 seconds)
- [ ] SSL certificate active (automatic with Vercel)

### Switch to Production Mode
- [ ] Update Stripe to live keys (not test keys)
- [ ] Verify Firebase production database
- [ ] Set `NODE_ENV=production` in Vercel
- [ ] Update `FRONTEND_URL` to production domain

### Stripe Production Keys
Replace test keys with live keys:
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
```

**⚠️ Important:** Test thoroughly before switching to live mode!

### Post-Launch
- [ ] Monitor Vercel logs for errors
- [ ] Check Stripe Dashboard for payments
- [ ] Monitor Firebase usage
- [ ] Test production payment flow
- [ ] Customer acceptance testing

---

## 🚨 Troubleshooting

### Deployment Fails
```bash
# Check Vercel logs
vercel logs

# Redeploy with verbose output
vercel --prod --debug
```

### Stripe Webhooks Not Working
1. Check webhook endpoint URL is correct
2. Verify `STRIPE_WEBHOOK_SECRET` in Vercel
3. Check Vercel function logs
4. Test with Stripe CLI: `stripe listen --forward-to YOUR_URL`

### Emails Not Sending
1. Verify SendGrid API key is valid
2. Check sender email is verified
3. Look at Vercel function logs for errors
4. Test SendGrid API directly: `curl https://api.sendgrid.com/v3/mail/send`

### Firebase Connection Issues
1. Verify all Firebase config variables in Vercel
2. Check Firebase security rules
3. Test Firebase connection in browser console

### Payment Processing Errors
1. Check Stripe test mode vs live mode
2. Verify webhook secret is correct
3. Look at Stripe Dashboard → Events for errors
4. Check Vercel logs for API errors

---

## 📈 Next Steps (Enterprise Features)

### Phase 1: Analytics Dashboard
- [ ] Admin analytics view
- [ ] Revenue tracking by mountain
- [ ] Commission reports for employees/partners
- [ ] Booking trends and charts

### Phase 2: Legal & Compliance
- [ ] Privacy Policy page
- [ ] Terms of Service page
- [ ] Refund Policy page
- [ ] GDPR compliance features
- [ ] Data export functionality

### Phase 3: Advanced Features
- [ ] Email notifications for admins
- [ ] SMS notifications (via Twilio)
- [ ] PDF waiver generation
- [ ] Automated season pass renewal
- [ ] Multi-language support

### Phase 4: Performance & Scale
- [ ] CDN for static assets
- [ ] Image optimization
- [ ] Database query optimization
- [ ] Caching strategy
- [ ] Load testing

---

## 💰 Cost Estimation

### Current Stack (Free Tiers)
- **Vercel**: Free for hobby projects (100GB bandwidth)
- **Firebase**: Free tier (50K reads, 20K writes per day)
- **Stripe**: 2.9% + $0.30 per transaction
- **SendGrid**: Free (100 emails/day)

### Estimated Monthly Costs (100 bookings/month)
- Vercel: $0 (within free tier)
- Firebase: $0 (within free tier)
- Stripe: ~$350 in fees (on $10K revenue)
- SendGrid: $0 (within free tier)

**Total**: ~$350/month (mainly Stripe fees)

### At Scale (1000 bookings/month)
- Vercel: $20/month (Pro plan)
- Firebase: $25/month (Blaze pay-as-you-go)
- Stripe: ~$3,500 in fees (on $100K revenue)
- SendGrid: $15/month (Essentials plan)

**Total**: ~$3,560/month

---

## ✅ Deployment Complete!

Once all steps are completed:

1. Share production URL with customer
2. Provide admin credentials
3. Conduct training session
4. Monitor for first week
5. Collect feedback for improvements

**Production URL**: `https://your-project-name.vercel.app`

---

## 🆘 Support

- **Vercel Docs**: https://vercel.com/docs
- **Firebase Docs**: https://firebase.google.com/docs
- **Stripe Docs**: https://stripe.com/docs
- **SendGrid Docs**: https://docs.sendgrid.com

**Emergency Rollback**:
```bash
# View deployments
vercel list

# Rollback to previous deployment
vercel rollback [deployment-url]
```
