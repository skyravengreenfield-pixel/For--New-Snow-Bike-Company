# 🚀 Firebase Setup & Deployment Guide

## Current Status: Firebase Configuration Ready

Your application is **configured** but needs **credentials** to connect to Firebase.

---

## 🔧 Quick Setup (5 Minutes)

### Step 1: Get Firebase Credentials

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project** (or create a new one)
3. Click the **gear icon ⚙️** next to "Project Overview"
4. Click **"Project settings"**
5. Scroll to **"Your apps"** section
6. If you don't have a web app:
   - Click the **web icon** (</>)
   - Register app with name: "OneUp Sportz"
   - Copy the `firebaseConfig` object
7. If you already have a web app, click it and copy the config

### Step 2: Update Your .env File

Open `/workspaces/Refactored-Waffle/.env` and replace the placeholder values:

```env
VITE_FIREBASE_API_KEY=AIzaSy...  # Your actual API key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### Step 3: Test Connection

```bash
npm install dotenv  # If not already installed
node test-firebase-connection.js
```

This will verify:
- ✅ Environment variables are set
- ✅ Firebase connection works
- ✅ Firestore is accessible
- ✅ Authentication is configured
- ✅ Storage is initialized

### Step 4: Enable Firebase Services

#### 4a. Enable Authentication
1. In Firebase Console, click **"Authentication"**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"**

#### 4b. Create Firestore Database
1. Click **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in production mode"**
4. Choose location: **"us-central"** (or nearest)
5. Click **"Enable"**

#### 4c. Deploy Security Rules
```bash
npm install -g firebase-tools
firebase login
firebase init firestore  # Select your project
firebase deploy --only firestore:rules
```

Or manually copy the rules from `firestore.rules` to Firebase Console.

### Step 5: Run Your Application

```bash
npm start
```

Visit: http://localhost:3000

---

## 🌐 Vercel Deployment

### Prerequisites
- Vercel account: https://vercel.com/signup
- GitHub repository connected to Vercel

### Step 1: Install Vercel CLI (Optional)

```bash
npm install -g vercel
vercel login
```

### Step 2: Set Environment Variables in Vercel

**Option A: Via Vercel Dashboard**
1. Go to: https://vercel.com/dashboard
2. Select your project
3. Go to **Settings** > **Environment Variables**
4. Add each variable from your `.env` file:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_MEASUREMENT_ID`
   - `VITE_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `SENDGRID_API_KEY`
   - `SENDGRID_FROM_EMAIL`
   - `SENDGRID_FROM_NAME`

**Option B: Via CLI**
```bash
vercel env add VITE_FIREBASE_API_KEY
# Paste your value when prompted
# Repeat for each variable
```

### Step 3: Deploy

**Automatic Deployment:**
- Push to your GitHub repository
- Vercel will automatically deploy

**Manual Deployment:**
```bash
cd /workspaces/Refactored-Waffle
vercel --prod
```

### Step 4: Configure Stripe Webhook

After deployment, set up your Stripe webhook:

1. Get your Vercel production URL: `https://your-app.vercel.app`
2. Go to: https://dashboard.stripe.com/webhooks
3. Click **"Add endpoint"**
4. Enter: `https://your-app.vercel.app/api/webhooks/stripe`
5. Select events to listen for:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
6. Copy the **Webhook signing secret**
7. Add it to Vercel environment variables as `STRIPE_WEBHOOK_SECRET`

---

## 🔍 Verify Deployment

### Check Firebase Connection
```bash
node test-firebase-connection.js
```

### Check Vercel Deployment
```bash
vercel logs
```

### Test Production App
1. Visit your Vercel URL
2. Try creating an account
3. Attempt a test booking
4. Check Firebase Console for data

---

## 📊 What's Already Configured

✅ **Firebase SDK** - Installed (v12.6.0)  
✅ **Firebase Config** - `/src/firebase.js`  
✅ **Database Service** - `/src/services/database.js`  
✅ **Auth Service** - `/src/services/auth.js`  
✅ **Security Rules** - `/firestore.rules`  
✅ **Vercel Config** - `/vercel.json`  
✅ **API Endpoints** - `/api/` folder  
✅ **Environment Template** - `.env` created  

---

## 🆘 Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
- Double-check your `VITE_FIREBASE_API_KEY` in `.env`
- Ensure no extra spaces or quotes

### "Permission denied" in Firestore
- Deploy your security rules: `firebase deploy --only firestore:rules`
- Or copy `firestore.rules` to Firebase Console

### Vercel build fails
- Check environment variables are set in Vercel dashboard
- Ensure all `VITE_` variables are present
- Check build logs: `vercel logs`

### Stripe payments not working
- Verify `VITE_STRIPE_PUBLISHABLE_KEY` (starts with `pk_test_`)
- Verify `STRIPE_SECRET_KEY` in Vercel (starts with `sk_test_`)
- Check webhook is configured correctly

---

## 🎯 Next Steps After Setup

1. **Test Authentication** - Create a test account
2. **Test Bookings** - Make a test reservation
3. **Test Payments** - Use Stripe test card: `4242 4242 4242 4242`
4. **Monitor Firebase** - Check Console for data
5. **Setup SendGrid** - For email confirmations (optional)

---

## 📞 Support

- **Firebase Docs**: https://firebase.google.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Stripe Docs**: https://stripe.com/docs

---

**Last Updated**: December 9, 2025  
**Production Commit**: 0f7b874  
**Current Branch**: codespace-refactored-waffle-wrp59j799rvrh5jvq
