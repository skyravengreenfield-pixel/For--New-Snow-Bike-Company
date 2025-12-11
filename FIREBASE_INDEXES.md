# Firebase Composite Index Setup

## Required Indexes for Query Optimization

### Why We Need These
The optimized database queries use `orderBy` + `limit` which require composite indexes in Firestore. Without these, queries will fail with an error message containing a link to create the index.

---

## 1. Bookings by Creation Date (All Bookings)

**Purpose:** Enables pagination in `getAllBookings()` for admin dashboard

**Collection:** `bookings`

**Fields:**
- `createdAt` - **Descending**

**Query Collection Group:** No

### How to Create:
1. Go to Firebase Console → Firestore Database
2. Click "Indexes" tab
3. Click "Create Index"
4. Enter:
   - Collection ID: `bookings`
   - Field: `createdAt`, Order: **Descending**
   - Query scope: Collection
5. Click "Create Index"
6. Wait 5-10 minutes for index to build

---

## 2. User Bookings by Date (User-Specific)

**Purpose:** Enables pagination in `getUserBookings()` for user profile

**Collection:** `bookings`

**Fields:**
- `userId` - **Ascending**
- `createdAt` - **Descending**

**Query Collection Group:** No

### How to Create:
1. Go to Firebase Console → Firestore Database
2. Click "Indexes" tab
3. Click "Create Index"
4. Enter:
   - Collection ID: `bookings`
   - Field 1: `userId`, Order: **Ascending**
   - Field 2: `createdAt`, Order: **Descending**
   - Query scope: Collection
5. Click "Create Index"
6. Wait 5-10 minutes for index to build

---

## 3. Employees by Name (Admin Management)

**Purpose:** Enables alphabetical sorting in `getAllEmployees()`

**Collection:** `employees`

**Fields:**
- `name` - **Ascending**

**Query Collection Group:** No

### How to Create:
1. Go to Firebase Console → Firestore Database
2. Click "Indexes" tab
3. Click "Create Index"
4. Enter:
   - Collection ID: `employees`
   - Field: `name`, Order: **Ascending**
   - Query scope: Collection
5. Click "Create Index"
6. Wait 1-2 minutes for index to build

---

## 4. Leaderboard by Top Speed (Global)

**Purpose:** Enables sorting in `getLeaderboard()` for ride tracking

**Collection:** `leaderboard`

**Fields:**
- `topSpeed` - **Descending**

**Query Collection Group:** No

### How to Create:
1. Go to Firebase Console → Firestore Database
2. Click "Indexes" tab
3. Click "Create Index"
4. Enter:
   - Collection ID: `leaderboard`
   - Field: `topSpeed`, Order: **Descending**
   - Query scope: Collection
5. Click "Create Index"
6. Wait 1-2 minutes for index to build

---

## 5. User Rides by Top Speed (Personal Bests)

**Purpose:** Enables sorting in `getUserRides()` for personal records

**Collection:** `leaderboard`

**Fields:**
- `userId` - **Ascending**
- `topSpeed` - **Descending**

**Query Collection Group:** No

### How to Create:
1. Go to Firebase Console → Firestore Database
2. Click "Indexes" tab
3. Click "Create Index"
4. Enter:
   - Collection ID: `leaderboard`
   - Field 1: `userId`, Order: **Ascending**
   - Field 2: `topSpeed`, Order: **Descending**
   - Query scope: Collection
5. Click "Create Index"
6. Wait 1-2 minutes for index to build

---

## Automatic Index Creation

**Alternative Method:** Just run the queries in your app! 

When you first try to use these optimized queries, Firebase will give an error with a URL like:
```
The query requires an index. Click here to create it: https://console.firebase.google.com/...
```

Simply click the link and Firebase will auto-create the index with the correct configuration!

---

## Verify Index Status

### In Firebase Console:
1. Go to Firestore Database → Indexes tab
2. Check status column:
   - 🔵 **Building** - Index is being created (wait 1-15 minutes)
   - ✅ **Enabled** - Index is ready to use
   - ❌ **Error** - Something went wrong, try recreating

### In Your App:
- Queries will fail until indexes are ready
- Once enabled, queries will work instantly
- Monitor Firebase console for any index errors

---

## Performance Impact

### Without Indexes:
- ❌ Queries fail with "missing index" error
- ❌ Firebase charges for full collection scans
- ❌ Slow performance with large datasets

### With Indexes:
- ✅ Queries execute in milliseconds
- ✅ Only charged for documents returned (not scanned)
- ✅ Fast even with 10,000+ documents
- ✅ Pagination works efficiently

---

## Maintenance

### When to Update Indexes:
- Adding new `orderBy` fields
- Changing sort order (ASC ↔ DESC)
- Adding new `where` clauses with `orderBy`
- Implementing complex queries

### Cost Considerations:
- Indexes are **free** to create
- Indexes are **free** to maintain
- Indexes **reduce** query costs by limiting document reads
- Each query only reads what it needs (50 docs instead of 1000s)

---

## Testing After Creation

1. **Deploy App to Vercel**
2. **Open Admin Dashboard** 
3. **Check Console for Errors**:
   - No errors = indexes working ✅
   - "Missing index" error = click the link to create
4. **Verify Performance**:
   - Bookings load quickly
   - Employees list loads instantly
   - Pagination works smoothly

---

## Troubleshooting

### "Index already exists"
- This is fine! Skip that index
- Or delete the old one and recreate

### "Index build failed"
- Check field names match exactly (case-sensitive)
- Verify collection names are correct
- Try creating manually via console

### Queries still slow after index creation
- Check if index status is "Enabled" (not "Building")
- Verify you're using the correct field names in code
- Make sure you imported `orderBy` and `limit` from Firebase

---

## Quick Reference

| Query Function | Collection | Index Fields |
|---------------|-----------|--------------|
| `getAllBookings()` | bookings | createdAt (DESC) |
| `getUserBookings()` | bookings | userId (ASC), createdAt (DESC) |
| `getAllEmployees()` | employees | name (ASC) |
| `getLeaderboard()` | leaderboard | topSpeed (DESC) |
| `getUserRides()` | leaderboard | userId (ASC), topSpeed (DESC) |

**Total Indexes Needed:** 5

**Estimated Build Time:** 5-15 minutes total

**Cost:** $0 (indexes are free)

---

## 🎯 Next Steps

1. ✅ Create all 3 indexes in Firebase Console
2. ✅ Wait for "Enabled" status
3. ✅ Deploy app to Vercel
4. ✅ Test queries in production
5. ✅ Monitor Firebase Analytics for performance improvements

---

**Pro Tip:** Create indexes during off-peak hours if you have a lot of existing data. Index builds can take longer with millions of documents.
