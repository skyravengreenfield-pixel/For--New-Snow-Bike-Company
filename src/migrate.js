import { 
  createEmployee, 
  createBooking, 
  createEvent,
  updateSettings,
  addLeaderboardEntry
} from './services/database';
import { db } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

// Your current MOCK_DB data
const MOCK_DB = {
  users: [
    { id: 'mock-user-1', name: 'Alex Rider', email: 'alex@rider.com', role: 'rider', phone: '(555) 123-4567', waiversSigned: [{ name: 'Alex Rider', isMinor: false, date: new Date().toISOString().split('T')[0]}], seasonPass: { active: true, expiresAt: '2025-12-31', purchasedDate: '2025-01-01', includesFreeBike: true } },
    { id: 'mock-user-partner-3', name: 'Peak Rentals LLC', email: 'peak@partner.com', role: 'partner', phone: '(555) 555-1000' },
    { id: 'mock-user-2', name: 'Sarah Smith', email: 'sarah@rider.com', role: 'rider', phone: '(555) 987-6543', waiversSigned: [], seasonPass: null },
  ],
  employees: [
    { id: 'emp-1', name: 'John Martinez', email: 'john@oneupsportz.com', phone: '(555) 111-2222', mountains: ['Vail'], position: 'Rental Manager', hireDate: '2024-01-15', codeword: 'vail123', referralCode: 'JOHN-VAIL', commission: 0.10 },
    { id: 'emp-2', name: 'Emily Chen', email: 'emily@oneupsportz.com', phone: '(555) 333-4444', mountains: ['Breckenridge'], position: 'Equipment Specialist', hireDate: '2024-03-20', codeword: 'breck456', referralCode: 'EMILY-BRECK', commission: 0.10 },
    { id: 'emp-3', name: 'Mike Johnson', email: 'mike@oneupsportz.com', phone: '(555) 555-6666', mountains: ['Keystone'], position: 'Safety Officer', hireDate: '2023-11-10', codeword: 'keystone789', referralCode: 'MIKE-KEY', commission: 0.10 },
  ],
  bookings: [
    {
      id: 'booking-101',
      mountain: 'Vail',
      dates: ['2025-03-10', '2025-03-11'],
      bikes: 2,
      gearSelections: [
          { helmet: 'Large', boots: '10' },
          { helmet: 'Medium', boots: 'None' }
      ],
      userId: 'mock-user-1',
      userName: 'Alex Rider',
      userEmail: 'alex@example.com',
      userPhone: '(555) 123-4567',
      date: '2025-03-10',
      isSeasonPass: false
    },
    {
      id: 'booking-102',
      mountain: 'Breckenridge',
      dates: ['2025-03-12'],
      bikes: 1,
      gearSelections: [
          { helmet: 'Medium', boots: '9' }
      ],
      userId: 'mock-user-2',
      userName: 'Sarah Smith',
      userEmail: 'sarah@example.com',
      userPhone: '(555) 987-6543',
      date: '2025-03-12',
      isSeasonPass: false
    }
  ],
  events: [
    { id: 'evt-1', title: 'Night Ride Under The Lights', mountain: 'Vail', date: '2025-03-15', startTime: '7:00 PM', description: 'Experience the thrill of night riding on illuminated trails. Perfect for intermediate to advanced riders.', price: 75, capacity: 20, registrations: 12 },
    { id: 'evt-2', title: 'Beginner Skills Clinic', mountain: 'Breckenridge', date: '2025-03-20', startTime: '10:00 AM', description: 'Learn the fundamentals of mountain biking with certified instructors. All equipment included.', price: 0, capacity: 15, registrations: 8 },
  ],
  leaderboard: [
    { username: 'SpeedDemon', topSpeed: 45.2 },
    { username: 'MountainKing', topSpeed: 41.0 },
    { username: 'DownhillDan', topSpeed: 38.5 },
  ],
  settings: {
    adminCodename: 'Snowfun21!'
  }
};

/**
 * Migration script to move MOCK_DB data to Firebase
 * Run this ONCE after Firebase is set up
 */
export const migrateDataToFirebase = async () => {
  console.log('🚀 Starting Firebase migration...');
  
  try {
    // 1. Migrate Users
    console.log('📁 Migrating users...');
    for (const user of MOCK_DB.users) {
      const { id, name, ...userData } = user;
      await setDoc(doc(db, 'users', id), {
        displayName: name,
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`✓ User created: ${name}`);
    }

    // 2. Migrate Employees
    console.log('\n📁 Migrating employees...');
    for (const employee of MOCK_DB.employees) {
      const { id, ...employeeData } = employee;
      await setDoc(doc(db, 'employees', id), {
        ...employeeData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`✓ Employee created: ${employee.name}`);
    }

    // 3. Migrate Bookings
    console.log('\n📁 Migrating bookings...');
    for (const booking of MOCK_DB.bookings) {
      const { id, ...bookingData } = booking;
      await setDoc(doc(db, 'bookings', id), {
        ...bookingData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`✓ Booking created: ${id}`);
    }

    // 4. Migrate Events
    console.log('\n📁 Migrating events...');
    for (const event of MOCK_DB.events) {
      const { id, ...eventData } = event;
      await setDoc(doc(db, 'events', id), {
        ...eventData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`✓ Event created: ${event.title}`);
    }

    // 5. Migrate Leaderboard
    console.log('\n📁 Migrating leaderboard...');
    for (const entry of MOCK_DB.leaderboard) {
      await addLeaderboardEntry(entry);
      console.log(`✓ Leaderboard entry created: ${entry.username}`);
    }

    // 6. Migrate Settings
    console.log('\n📁 Migrating settings...');
    await setDoc(doc(db, 'settings', 'global'), {
      ...MOCK_DB.settings,
      updatedAt: new Date()
    });
    console.log('✓ Settings created');

    console.log('\n✅ Migration complete! All data transferred to Firebase.');
    console.log('\n⚠️  Important: Update your App.jsx to use Firebase services instead of MOCK_DB');
    
    return { success: true };
  } catch (error) {
    console.error('❌ Migration failed:', error);
    return { success: false, error };
  }
};

/**
 * Test Firebase connection
 * Run this first to verify Firebase is set up correctly
 */
export const testFirebaseConnection = async () => {
  try {
    console.log('🔍 Testing Firebase connection...');
    
    // Try to read settings (should work even if empty)
    const settingsRef = doc(db, 'settings', 'test');
    await setDoc(settingsRef, { test: true, timestamp: new Date() });
    console.log('✅ Firebase connection successful!');
    
    return { success: true };
  } catch (error) {
    console.error('❌ Firebase connection failed:', error);
    console.log('\n📝 Troubleshooting:');
    console.log('1. Check that .env file exists with Firebase credentials');
    console.log('2. Verify Firebase project is created in console');
    console.log('3. Ensure Firestore is enabled in Firebase Console');
    console.log('4. Check that security rules are deployed');
    
    return { success: false, error };
  }
};

// Export for use in your app
export { MOCK_DB };
