# Firebase Quick Start Guide

## Step-by-Step Setup (5 minutes)

### 1. Create Firebase Project (2 min)

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Click "Add project"** or select existing project
3. **Name your project**: "OneUpSportz" (or preferred name)
4. **Disable Google Analytics** (optional, can enable later)
5. **Click "Create project"**

### 2. Enable Authentication (1 min)

1. In left sidebar, click **"Authentication"**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Click **"Email/Password"**
5. **Enable** the first toggle (Email/Password)
6. Click **"Save"**

### 3. Create Firestore Database (1 min)

1. In left sidebar, click **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in production mode"**
4. Choose location: **"us-central"** (or closest to you)
5. Click **"Enable"**

### 4. Get Your Firebase Config (1 min)

1. Click the **gear icon** (⚙️) next to "Project Overview"
2. Click **"Project settings"**
3. Scroll down to **"Your apps"** section
4. Click the **web icon** (</>) to add a web app
5. Register app with name: **"OneUpSportz Web"**
6. **Copy the firebaseConfig object**

### 5. Add Config to Your App (30 seconds)

1. In your project, copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and paste your values:
   ```env
   REACT_APP_FIREBASE_API_KEY=AIza...
   REACT_APP_FIREBASE_AUTH_DOMAIN=oneup-12345.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=oneup-12345
   REACT_APP_FIREBASE_STORAGE_BUCKET=oneup-12345.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
   REACT_APP_FIREBASE_APP_ID=1:123456789:web:abc123
   ```

### 6. Deploy Security Rules (30 seconds)

1. In Firebase Console, go to **Firestore Database**
2. Click **"Rules"** tab
3. Copy contents from `firestore.rules` in your project
4. Paste into the rules editor
5. Click **"Publish"**

### 7. Initialize Settings Document (optional)

Run this once in your browser console after starting your app:

```javascript
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

await setDoc(doc(db, 'settings', 'global'), {
  adminCodename: 'Snowfun21!',
  updatedAt: new Date()
});

console.log('Settings initialized!');
```

## Testing Your Setup

### Test Authentication
```javascript
import { registerUser } from './services/auth';

// Create a test account
const result = await registerUser(
  'test@example.com',
  'password123',
  'Test User',
  'rider'
);

console.log(result); // Should show success: true
```

### Test Database
```javascript
import { createBooking } from './services/database';

// Create a test booking
const result = await createBooking({
  mountain: 'Vail',
  dates: ['2025-03-15'],
  bikes: 1,
  userId: 'test-user-id',
  userName: 'Test User'
});

console.log(result); // Should show success: true with booking ID
```

## Common Issues & Solutions

### Issue: "Firebase: Error (auth/configuration-not-found)"
**Solution**: Make sure `.env` file exists and `npm start` was restarted after creating it.

### Issue: "Missing or insufficient permissions"
**Solution**: Deploy the security rules from `firestore.rules` to Firebase Console.

### Issue: "No Firebase App '[DEFAULT]' has been created"
**Solution**: Make sure `import './firebase'` is added at top of your main component.

### Issue: Environment variables not loading
**Solution**: 
1. Restart development server (`npm start`)
2. Make sure variables start with `REACT_APP_`
3. Check `.env` file is in project root

## Next Steps

Once Firebase is connected:

1. **Test the connection** with the test scripts above
2. **Migrate existing data** (see MIGRATION_GUIDE.md)
3. **Update App.jsx** to use Firebase instead of MOCK_DB
4. **Add error handling** for network issues
5. **Add loading states** for async operations

## Need Help?

- Firebase Docs: https://firebase.google.com/docs
- Firestore Docs: https://firebase.google.com/docs/firestore
- Auth Docs: https://firebase.google.com/docs/auth

Your setup is complete! 🎉
