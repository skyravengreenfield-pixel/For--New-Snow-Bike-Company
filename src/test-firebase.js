// Test Firebase Connection
// Run this in your browser console to verify Firebase is working

import { testFirebaseConnection, migrateDataToFirebase } from './migrate';

// Step 1: Test connection
console.log('🔍 Testing Firebase connection...');
testFirebaseConnection().then(result => {
  if (result.success) {
    console.log('✅ Firebase connected successfully!');
    console.log('\n📦 Ready to migrate data.');
    console.log('Run: migrateData()');
  } else {
    console.error('❌ Connection failed:', result.error);
  }
});

// Step 2: Run this after connection test passes
window.migrateData = async () => {
  console.log('🚀 Starting data migration...');
  const result = await migrateDataToFirebase();
  if (result.success) {
    console.log('✅ All data migrated to Firebase!');
    console.log('🎉 Your app is now using Firebase database!');
  } else {
    console.error('❌ Migration failed:', result.error);
  }
};

console.log('\n📝 Instructions:');
console.log('1. Wait for connection test to complete');
console.log('2. If successful, run: migrateData()');
console.log('3. Check Firebase Console to see your data');
