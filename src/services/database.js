import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  query, 
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

// ============================================
// QUERY OPTIMIZATION HELPERS
// ============================================

const DEFAULT_PAGE_SIZE = 50;
const MAX_QUERY_SIZE = 100;

// Cache for frequently accessed data
const dataCache = {
  employees: { data: null, timestamp: null, ttl: 5 * 60 * 1000 }, // 5 minutes
  settings: { data: null, timestamp: null, ttl: 10 * 60 * 1000 }, // 10 minutes
};

function isCacheValid(cacheKey) {
  const cache = dataCache[cacheKey];
  if (!cache.data || !cache.timestamp) return false;
  return Date.now() - cache.timestamp < cache.ttl;
}

function setCache(cacheKey, data) {
  dataCache[cacheKey] = {
    data,
    timestamp: Date.now(),
    ttl: dataCache[cacheKey].ttl
  };
}

// Clear cache helper
export const clearCache = (cacheKey = null) => {
  if (cacheKey) {
    if (dataCache[cacheKey]) {
      dataCache[cacheKey].data = null;
      dataCache[cacheKey].timestamp = null;
    }
  } else {
    // Clear all caches
    Object.keys(dataCache).forEach(key => {
      dataCache[key].data = null;
      dataCache[key].timestamp = null;
    });
  }
};

// ============================================
// USERS
// ============================================

export const createUser = async (userId, userData) => {
  try {
    await setDoc(doc(db, 'users', userId), {
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error creating user:', error);
    return { success: false, error };
  }
};

export const getUser = async (userId) => {
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } };
    }
    return { success: false, error: 'User not found' };
  } catch (error) {
    console.error('Error getting user:', error);
    return { success: false, error };
  }
};

export const updateUser = async (userId, updates) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating user:', error);
    return { success: false, error };
  }
};

// ============================================
// EMPLOYEES
// ============================================

export const createEmployee = async (employeeData) => {
  try {
    const docRef = await addDoc(collection(db, 'employees'), {
      ...employeeData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    // Invalidate cache
    clearCache('employees');
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error creating employee:', error);
    return { success: false, error };
  }
};

export const getAllEmployees = async () => {
  try {
    // Check cache first
    if (isCacheValid('employees')) {
      console.log('📦 Using cached employees');
      return { success: true, data: dataCache.employees.data };
    }
    
    const q = query(
      collection(db, 'employees'),
      orderBy('name'),
      limit(MAX_QUERY_SIZE)
    );
    const querySnapshot = await getDocs(q);
    const employees = [];
    querySnapshot.forEach((doc) => {
      employees.push({ id: doc.id, ...doc.data() });
    });
    
    // Cache the results
    setCache('employees', employees);
    
    return { success: true, data: employees };
  } catch (error) {
    console.error('Error getting employees:', error);
    return { success: false, error };
  }
};

export const updateEmployee = async (employeeId, updates) => {
  try {
    await updateDoc(doc(db, 'employees', employeeId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    
    // Invalidate cache
    clearCache('employees');
    
    return { success: true };
  } catch (error) {
    console.error('Error updating employee:', error);
    return { success: false, error };
  }
};

export const deleteEmployee = async (employeeId) => {
  try {
    await deleteDoc(doc(db, 'employees', employeeId));
    
    // Invalidate cache
    clearCache('employees');
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting employee:', error);
    return { success: false, error };
  }
};

export const getEmployeeByCodeword = async (codeword) => {
  try {
    const q = query(collection(db, 'employees'), where('codeword', '==', codeword));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { success: true, data: { id: doc.id, ...doc.data() } };
    }
    return { success: false, error: 'Employee not found' };
  } catch (error) {
    console.error('Error finding employee:', error);
    return { success: false, error };
  }
};

// ============================================
// BOOKINGS
// ============================================

export const createBooking = async (bookingData) => {
  try {
    const docRef = await addDoc(collection(db, 'bookings'), {
      ...bookingData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error creating booking:', error);
    return { success: false, error };
  }
};

export const getBooking = async (bookingId) => {
  try {
    const docSnap = await getDoc(doc(db, 'bookings', bookingId));
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } };
    }
    return { success: false, error: 'Booking not found' };
  } catch (error) {
    console.error('Error getting booking:', error);
    return { success: false, error };
  }
};

export const getAllBookings = async (pageSize = DEFAULT_PAGE_SIZE, lastDoc = null) => {
  try {
    let q = query(
      collection(db, 'bookings'),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
    
    // Pagination support
    if (lastDoc) {
      q = query(
        collection(db, 'bookings'),
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(pageSize)
      );
    }
    
    const querySnapshot = await getDocs(q);
    const bookings = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    
    const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
    
    return { 
      success: true, 
      data: bookings,
      lastDoc: lastVisible,
      hasMore: bookings.length === pageSize
    };
  } catch (error) {
    console.error('Error getting bookings:', error);
    return { success: false, error };
  }
};

export const getUserBookings = async (userId, pageSize = DEFAULT_PAGE_SIZE) => {
  try {
    const q = query(
      collection(db, 'bookings'), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
    const querySnapshot = await getDocs(q);
    const bookings = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: bookings };
  } catch (error) {
    console.error('Error getting user bookings:', error);
    return { success: false, error };
  }
};

export const getBookingsByMountain = async (mountain) => {
  try {
    const q = query(collection(db, 'bookings'), where('mountain', '==', mountain));
    const querySnapshot = await getDocs(q);
    const bookings = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: bookings };
  } catch (error) {
    console.error('Error getting mountain bookings:', error);
    return { success: false, error };
  }
};

export const getBookingsByReferralCode = async (referralCode) => {
  try {
    const q = query(collection(db, 'bookings'), where('referralCode', '==', referralCode));
    const querySnapshot = await getDocs(q);
    const bookings = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: bookings };
  } catch (error) {
    console.error('Error getting referral bookings:', error);
    return { success: false, error };
  }
};

export const updateBooking = async (bookingId, updates) => {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating booking:', error);
    return { success: false, error };
  }
};

export const deleteBooking = async (bookingId) => {
  try {
    await deleteDoc(doc(db, 'bookings', bookingId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting booking:', error);
    return { success: false, error };
  }
};

// ============================================
// EVENTS
// ============================================

export const createEvent = async (eventData) => {
  try {
    const docRef = await addDoc(collection(db, 'events'), {
      ...eventData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error creating event:', error);
    return { success: false, error };
  }
};

export const getAllEvents = async () => {
  try {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'));
    const querySnapshot = await getDocs(q);
    const events = [];
    querySnapshot.forEach((doc) => {
      events.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, data: events };
  } catch (error) {
    console.error('Error getting events:', error);
    return { success: false, error };
  }
};

export const updateEvent = async (eventId, updates) => {
  try {
    await updateDoc(doc(db, 'events', eventId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating event:', error);
    return { success: false, error };
  }
};

export const deleteEvent = async (eventId) => {
  try {
    await deleteDoc(doc(db, 'events', eventId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting event:', error);
    return { success: false, error };
  }
};

// ============================================
// WAIVERS
// ============================================

export const createWaiver = async (userId, waiverData) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const currentWaivers = userDoc.data().waiversSigned || [];
      await updateDoc(userRef, {
        waiversSigned: [...currentWaivers, { ...waiverData, signedAt: serverTimestamp() }],
        updatedAt: serverTimestamp()
      });
      return { success: true };
    }
    return { success: false, error: 'User not found' };
  } catch (error) {
    console.error('Error creating waiver:', error);
    return { success: false, error };
  }
};

// ============================================
// SETTINGS
// ============================================

export const getSettings = async () => {
  try {
    const docSnap = await getDoc(doc(db, 'settings', 'global'));
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    }
    // Return defaults if not exists
    return { success: true, data: { adminCodename: 'Snowfun21!' } };
  } catch (error) {
    console.error('Error getting settings:', error);
    return { success: false, error };
  }
};

export const updateSettings = async (updates) => {
  try {
    await updateDoc(doc(db, 'settings', 'global'), {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating settings:', error);
    return { success: false, error };
  }
};

// ============================================
// LEADERBOARD
// ============================================

export const getLeaderboard = async (limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'leaderboard'),
      orderBy('topSpeed', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const leaderboard = [];
    querySnapshot.forEach((doc) => {
      leaderboard.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: leaderboard };
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    return { success: false, error, data: [] };
  }
};

export const addLeaderboardEntry = async (entryData) => {
  try {
    const docRef = await addDoc(collection(db, 'leaderboard'), {
      ...entryData,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error adding leaderboard entry:', error);
    return { success: false, error };
  }
};

// Get user's personal best rides
export const getUserRides = async (userId, limitCount = 10) => {
  try {
    const q = query(
      collection(db, 'leaderboard'),
      where('userId', '==', userId),
      orderBy('topSpeed', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const rides = [];
    querySnapshot.forEach((doc) => {
      rides.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: rides };
  } catch (error) {
    console.error('Error getting user rides:', error);
    return { success: false, error, data: [] };
  }
};
