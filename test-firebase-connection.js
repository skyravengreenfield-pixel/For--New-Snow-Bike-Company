#!/usr/bin/env node

/**
 * Firebase Connection Test Utility
 * Tests Firebase configuration and connectivity
 * 
 * Run with: node test-firebase-connection.js
 */

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

console.log('🔍 Firebase Connection Test\n');
console.log('=' .repeat(50));

// Check environment variables
const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

console.log('\n📋 Checking Environment Variables...');
let allEnvVarsPresent = true;

requiredEnvVars.forEach(varName => {
  const value = process.env[varName];
  if (!value || value.includes('your_') || value.includes('your-project')) {
    console.log(`❌ ${varName}: NOT SET or using placeholder`);
    allEnvVarsPresent = false;
  } else {
    console.log(`✅ ${varName}: ${value.substring(0, 20)}...`);
  }
});

if (!allEnvVarsPresent) {
  console.log('\n⚠️  CONFIGURATION REQUIRED');
  console.log('=' .repeat(50));
  console.log('\nPlease update your .env file with actual Firebase credentials:');
  console.log('1. Go to: https://console.firebase.google.com/');
  console.log('2. Select your project');
  console.log('3. Click the gear icon ⚙️ > Project settings');
  console.log('4. Scroll to "Your apps" section');
  console.log('5. Copy the firebaseConfig values to your .env file\n');
  process.exit(1);
}

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID
};

console.log('\n🔥 Initializing Firebase...');

try {
  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  console.log('✅ Firebase app initialized successfully');

  // Test Firestore
  console.log('\n📊 Testing Firestore Connection...');
  const db = getFirestore(app);
  
  // Try to list collections
  const testCollection = collection(db, 'settings');
  const snapshot = await getDocs(testCollection);
  console.log(`✅ Firestore connected - ${snapshot.size} document(s) in settings collection`);

  // Test Authentication
  console.log('\n🔐 Testing Firebase Authentication...');
  const auth = getAuth(app);
  console.log('✅ Authentication service initialized');

  // Test Storage
  console.log('\n📦 Testing Firebase Storage...');
  const storage = getStorage(app);
  console.log('✅ Storage service initialized');

  console.log('\n' + '=' .repeat(50));
  console.log('✅ ALL TESTS PASSED - Firebase is properly configured!');
  console.log('=' .repeat(50));
  console.log('\nYou can now run your application with: npm start\n');

  process.exit(0);

} catch (error) {
  console.log('\n❌ CONNECTION FAILED');
  console.log('=' .repeat(50));
  console.error('\nError:', error.message);
  
  if (error.code === 'auth/invalid-api-key') {
    console.log('\n💡 Your API key appears to be invalid.');
    console.log('   Please double-check the VITE_FIREBASE_API_KEY in your .env file.');
  } else if (error.code === 'permission-denied') {
    console.log('\n💡 Permission denied - check your Firestore security rules.');
  } else {
    console.log('\n💡 Please verify your Firebase configuration in .env file.');
  }
  
  console.log('\nFor setup instructions, see: QUICKSTART.md\n');
  process.exit(1);
}
