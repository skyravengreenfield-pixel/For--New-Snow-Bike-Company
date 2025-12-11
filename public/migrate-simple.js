// Simple Migration Script - Run in Browser Console
// Copy and paste this entire script into your browser console (F12)

const runMigration = async () => {
  console.log('🚀 Starting Firebase Migration...\n');
  
  try {
    // Import Firebase
    const { db } = await import('./firebase.js');
    const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    
    // Your MOCK_DB data
    const MOCK_DB = {
      users: [
        { id: 'mock-user-1', name: 'Alex Rider', email: 'alex@rider.com', role: 'rider', phone: '(555) 123-4567', waiversSigned: [{ name: 'Alex Rider', isMinor: false, date: '2025-01-15'}], seasonPass: { active: true, expiresAt: '2025-12-31', purchasedDate: '2025-01-01', includesFreeBike: true } },
        { id: 'mock-user-partner-3', name: 'Peak Rentals LLC', email: 'peak@partner.com', role: 'partner', phone: '(555) 555-1000' },
        { id: 'mock-user-2', name: 'Sarah Smith', email: 'sarah@rider.com', role: 'rider', phone: '(555) 987-6543', waiversSigned: [], seasonPass: null },
      ],
      employees: [
        { id: 'emp-1', name: 'John Martinez', email: 'john@oneupsportz.com', phone: '(555) 111-2222', mountains: ['Vail'], position: 'Rental Manager', hireDate: '2024-01-15', codeword: 'vail123', referralCode: 'JOHN-VAIL', commission: 0.10 },
        { id: 'emp-2', name: 'Emily Chen', email: 'emily@oneupsportz.com', phone: '(555) 333-4444', mountains: ['Breckenridge'], position: 'Equipment Specialist', hireDate: '2024-03-20', codeword: 'breck456', referralCode: 'EMILY-BRECK', commission: 0.10 },
        { id: 'emp-3', name: 'Mike Johnson', email: 'mike@oneupsportz.com', phone: '(555) 555-6666', mountains: ['Keystone'], position: 'Safety Officer', hireDate: '2023-11-10', codeword: 'keystone789', referralCode: 'MIKE-KEY', commission: 0.10 },
      ],
      bookings: [
        { id: 'booking-101', mountain: 'Vail', dates: ['2025-03-10', '2025-03-11'], bikes: 2, gearSelections: [{ helmet: 'Large', boots: '10' }, { helmet: 'Medium', boots: 'None' }], userId: 'mock-user-1', userName: 'Alex Rider', userEmail: 'alex@example.com', userPhone: '(555) 123-4567', date: '2025-03-10', isSeasonPass: false },
        { id: 'booking-102', mountain: 'Breckenridge', dates: ['2025-03-12'], bikes: 1, gearSelections: [{ helmet: 'Medium', boots: '9' }], userId: 'mock-user-2', userName: 'Sarah Smith', userEmail: 'sarah@example.com', userPhone: '(555) 987-6543', date: '2025-03-12', isSeasonPass: false }
      ],
      events: [
        { id: 'evt-1', title: 'Night Ride Under The Lights', mountain: 'Vail', date: '2025-03-15', startTime: '7:00 PM', description: 'Experience the thrill of night riding on illuminated trails.', price: 75, capacity: 20, registrations: 12 },
        { id: 'evt-2', title: 'Beginner Skills Clinic', mountain: 'Breckenridge', date: '2025-03-20', startTime: '10:00 AM', description: 'Learn the fundamentals of Snow biking with a expert specialist.', price: 0, capacity: 15, registrations: 8 },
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

    let successCount = 0;
    let totalCount = 0;

    // 1. Migrate Users
    console.log('📁 Migrating users...');
    for (const user of MOCK_DB.users) {
      totalCount++;
      const { id, name, ...userData } = user;
      await setDoc(doc(db, 'users', id), {
        displayName: name,
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      successCount++;
      console.log(`✓ User: ${name}`);
    }

    // 2. Migrate Employees
    console.log('\n📁 Migrating employees...');
    for (const employee of MOCK_DB.employees) {
      totalCount++;
      const { id, ...employeeData } = employee;
      await setDoc(doc(db, 'employees', id), {
        ...employeeData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      successCount++;
      console.log(`✓ Employee: ${employee.name}`);
    }

    // 3. Migrate Bookings
    console.log('\n📁 Migrating bookings...');
    for (const booking of MOCK_DB.bookings) {
      totalCount++;
      const { id, ...bookingData } = booking;
      await setDoc(doc(db, 'bookings', id), {
        ...bookingData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      successCount++;
      console.log(`✓ Booking: ${id}`);
    }

    // 4. Migrate Events
    console.log('\n📁 Migrating events...');
    for (const event of MOCK_DB.events) {
      totalCount++;
      const { id, ...eventData } = event;
      await setDoc(doc(db, 'events', id), {
        ...eventData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      successCount++;
      console.log(`✓ Event: ${event.title}`);
    }

    // 5. Migrate Leaderboard
    console.log('\n📁 Migrating leaderboard...');
    for (let i = 0; i < MOCK_DB.leaderboard.length; i++) {
      totalCount++;
      const entry = MOCK_DB.leaderboard[i];
      await setDoc(doc(db, 'leaderboard', `entry-${i + 1}`), {
        ...entry,
        createdAt: new Date()
      });
      successCount++;
      console.log(`✓ Leaderboard: ${entry.username}`);
    }

    // 6. Migrate Settings
    console.log('\n📁 Migrating settings...');
    totalCount++;
    await setDoc(doc(db, 'settings', 'global'), {
      ...MOCK_DB.settings,
      updatedAt: new Date()
    });
    successCount++;
    console.log('✓ Settings created');

    console.log(`\n✅ Migration Complete! ${successCount}/${totalCount} documents migrated.`);
    console.log('\n🎉 Check your Firebase Console to see the data:');
    console.log('https://console.firebase.google.com/project/oneup-sportz-86da5/firestore');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    console.error('Error details:', error.message);
  }
};

// Run it!
console.log('🔥 Firebase Migration Script Loaded');
console.log('Starting migration in 2 seconds...\n');
setTimeout(runMigration, 2000);
