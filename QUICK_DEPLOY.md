# 🚀 Quick Deployment Guide

## 5-Minute Deploy to Vercel

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Login
```bash
vercel login
```

### Step 3: Deploy
```bash
# Test deployment
vercel

# Production deployment
vercel --prod
```

### Step 4: Add Environment Variables

Go to **Vercel Dashboard → Your Project → Settings → Environment Variables**

Add these (copy from `.env` if you have one):

```bash
# Firebase (Already in your code, but also add to Vercel)
VITE_FIREBASE_API_KEY=AIzaSyCJeqd5BvYFWdPUeiqOgCMOPBKs8iZn8w8
VITE_FIREBASE_AUTH_DOMAIN=oneup-inventory.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=oneup-inventory
VITE_FIREBASE_STORAGE_BUCKET=oneup-inventory.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=672768851226
VITE_FIREBASE_APP_ID=1:672768851226:web:9b5afd01a7ff32c7ff67e2
VITE_FIREBASE_MEASUREMENT_ID=G-NQZRZYHXD0

# Stripe (IMPORTANT: Get your secret key!)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_51SbuVxKPmSE60AQTxdQ...
STRIPE_SECRET_KEY=sk_test_... (Get from Stripe Dashboard → Developers → API Keys)
STRIPE_WEBHOOK_SECRET=whsec_... (Configure in Step 5)

# SendGrid (Get API key after signup)
SENDGRID_API_KEY=SG.xxx (Get from SendGrid → Settings → API Keys)
SENDGRID_FROM_EMAIL=bookings@oneupsportz.com
SENDGRID_FROM_NAME=OneUp Sportz

# Frontend URL (Update after deployment)
FRONTEND_URL=https://your-project-name.vercel.app
```

### Step 5: Configure Stripe Webhook

1. After deployment, copy your Vercel URL: `https://your-project-name.vercel.app`
2. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/test/webhooks)
3. Click **"Add endpoint"**
4. Endpoint URL: `https://your-project-name.vercel.app/api/webhooks/stripe`
5. Select events: `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`
6. Copy the **Signing secret** (starts with `whsec_`)
7. Add to Vercel as `STRIPE_WEBHOOK_SECRET`

### Step 6: Set Up SendGrid (Optional but Recommended)

1. Go to [SendGrid.com](https://sendgrid.com/) and sign up (free 100 emails/day)
2. Verify sender email: **Settings → Sender Authentication**
3. Create API key: **Settings → API Keys** → Create API Key
4. Copy API key and add to Vercel as `SENDGRID_API_KEY`

### Step 7: Redeploy with Environment Variables
```bash
vercel --prod
```

---

## 🧪 Test Your Deployment

### Test 1: Login
1. Go to your Vercel URL
2. Login with Firebase credentials
3. Should stay logged in after refresh ✅

### Test 2: Booking
1. Make a test booking
2. Check Firebase console - should see new booking ✅

### Test 3: Payment (Use Test Card)
1. Click "Pay Now"
2. Use card: `4242 4242 4242 4242`
3. Should redirect back and mark booking as paid ✅

### Test 4: Email (If SendGrid configured)
1. Complete booking
2. Check email for confirmation ✅

---

## ✅ You're Live!

Your production app is now running at:
**https://your-project-name.vercel.app**

### What's Working:
- ✅ Firebase authentication with persistence
- ✅ Bookings saved to Firebase database
- ✅ Stripe payment processing (test mode)
- ✅ Email confirmations (if SendGrid configured)
- ✅ Error handling and user feedback
- ✅ Mobile responsive design

### To Switch to Live Mode:
1. Replace Stripe test keys with live keys in Vercel
2. Test thoroughly with test cards first!
3. Monitor Stripe Dashboard for real transactions

---

## 🚨 Quick Troubleshooting

**Problem**: Deployment fails
```bash
vercel logs
# Check for errors, usually missing dependencies
```

**Problem**: Payment not working
- Check Stripe keys are correct (test mode uses `pk_test_` and `sk_test_`)
- Verify webhook secret is set
- Check Vercel logs: `vercel logs`

**Problem**: Emails not sending
- Verify SendGrid API key
- Check sender email is verified
- Logs: `vercel logs --follow`

**Problem**: Firebase errors
- Verify all Firebase config variables in Vercel
- Check Firebase security rules are deployed

---

## 📞 Need Help?

Check the full deployment guide: `DEPLOYMENT_CHECKLIST.md`

**Common Commands**:
```bash
vercel list                  # View all deployments
vercel logs                  # View function logs
vercel env pull              # Pull environment variables
vercel --prod                # Deploy to production
vercel rollback [url]        # Rollback if needed
```
