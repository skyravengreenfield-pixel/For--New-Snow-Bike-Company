# Firebase Firestore Database Structure

## Collections Overview

### 1. **users** (Collection)
Stores all user accounts (riders, partners, admins)

```javascript
{
  userId: "auto-generated-id",
  email: "user@example.com",
  displayName: "John Doe",
  role: "rider", // "rider", "partner", or "admin"
  phone: "(555) 123-4567",
  waiversSigned: [
    {
      name: "John Doe",
      isMinor: false,
      date: "2025-01-15",
      signedAt: Timestamp
    }
  ],
  seasonPass: {
    active: true,
    expiresAt: "2025-12-31",
    purchasedDate: "2025-01-01",
    includesFreeBike: true
  },
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### 2. **employees** (Collection)
Stores employee information and credentials

```javascript
{
  employeeId: "auto-generated-id",
  name: "Jane Smith",
  email: "jane@oneupsportz.com",
  phone: "(555) 111-2222",
  mountains: ["Vail", "Breckenridge"],
  position: "Rental Manager",
  hireDate: "2024-01-15",
  codeword: "vail123",
  referralCode: "JANE-VAIL",
  commission: 0.10, // 10%
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### 3. **bookings** (Collection)
Stores all bike rental reservations

```javascript
{
  bookingId: "auto-generated-id",
  mountain: "Vail",
  dates: ["2025-03-10", "2025-03-11"],
  date: "2025-03-10", // Primary date for sorting
  bikes: 2,
  gearSelections: [
    { helmet: "Large", boots: "10" },
    { helmet: "Medium", boots: "None" }
  ],
  riderNames: ["John Doe", "Jane Smith"],
  userId: "user-id",
  userName: "John Doe",
  userEmail: "john@example.com",
  userPhone: "(555) 123-4567",
  isSeasonPass: false,
  referralCode: "JOHN-VAIL", // Employee, partner, or rider referral code
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### 4. **events** (Collection)
Stores special events and group rides

```javascript
{
  eventId: "auto-generated-id",
  title: "Night Ride Under The Lights",
  mountain: "Vail",
  date: "2025-03-15",
  startTime: "7:00 PM",
  description: "Experience the thrill of night riding...",
  price: 75, // 0 for free events
  capacity: 20,
  registrations: 12,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### 5. **settings** (Collection)
System-wide settings (single document: "global")

```javascript
{
  adminCodename: "Snowfun21!",
  updatedAt: Timestamp
}
```

### 6. **leaderboard** (Collection)
Speed tracking leaderboard

```javascript
{
  entryId: "auto-generated-id",
  username: "SpeedDemon",
  userId: "user-id",
  topSpeed: 45.2,
  createdAt: Timestamp
}
```

## Indexes Required

Create these composite indexes in Firebase Console:

1. **bookings**
   - mountain (Ascending) + date (Ascending)
   - userId (Ascending) + date (Descending)
   - referralCode (Ascending) + date (Descending)

2. **events**
   - mountain (Ascending) + date (Ascending)

3. **leaderboard**
   - topSpeed (Descending) + createdAt (Descending)

## Setup Instructions

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Name it "OneUpSportz" (or your preferred name)
4. Enable Google Analytics (optional)
5. Create project

### 2. Enable Authentication
1. In Firebase Console, go to Authentication
2. Click "Get started"
3. Enable "Email/Password" sign-in method
4. (Optional) Enable Google, Facebook, or other providers

### 3. Create Firestore Database
1. In Firebase Console, go to Firestore Database
2. Click "Create database"
3. Start in **Production mode** (we'll add security rules)
4. Choose a location (preferably closest to your users)
5. Click "Enable"

### 4. Add Your Web App
1. In Project Overview, click the web icon (</>)
2. Register app with nickname "OneUpSportz Web"
3. Copy the Firebase configuration object
4. Paste it into `src/firebase.js` replacing the placeholder config

### 5. Deploy Security Rules
1. In Firestore Database, go to "Rules" tab
2. Copy contents from `firestore.rules`
3. Paste and click "Publish"

### 6. Create Initial Documents
Run this in your app once to initialize:
```javascript
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// Initialize settings
await setDoc(doc(db, 'settings', 'global'), {
  adminCodename: 'Snowfun21!',
  updatedAt: new Date()
});
```

## Migration from MOCK_DB

See `MIGRATION_GUIDE.md` for step-by-step instructions on migrating your existing MOCK_DB data to Firebase.
