#!/usr/bin/env node

/**
 * MongoDB Atlas Connection Tester
 * Tests if the MongoDB connection string is valid and connectable
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/.env' });

const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  console.log('❌ ERROR: MONGO_URI not found in backend/.env');
  console.log('\nPlease set MONGO_URI first!');
  console.log('Follow guide: MONGODB_ATLAS_SETUP.md');
  process.exit(1);
}

console.log('🧪 Testing MongoDB Connection...');
console.log(`📍 Connection String: ${mongoUri.substring(0, 50)}...`);
console.log('');

// Test connection
mongoose.connect(mongoUri, {
  connectTimeoutMS: 10000,
  serverSelectionTimeoutMS: 10000,
  retryWrites: true,
  w: 'majority'
})
  .then(() => {
    console.log('✅ SUCCESS: MongoDB Atlas Connected!');
    console.log('');
    console.log('✨ You can now:');
    console.log('   1. Run: npm run dev (in backend folder)');
    console.log('   2. Run: npm run dev (in frontend folder)');
    console.log('   3. Visit: http://localhost:5173');
    console.log('');
    process.exit(0);
  })
  .catch(err => {
    console.log('❌ Connection Failed');
    console.log('');
    
    if (err.message.includes('ENOTFOUND')) {
      console.log('⚠️  Error: DNS Resolution Failed');
      console.log('   Cluster cannot be found');
      console.log('');
      console.log('   Solution:');
      console.log('   1. Check if MongoDB cluster exists');
      console.log('   2. Verify cluster name in connection string');
      console.log('   3. Create a new cluster if needed');
      console.log('');
      console.log('   Guide: MONGODB_ATLAS_SETUP.md');
    } else if (err.message.includes('authentication')) {
      console.log('⚠️  Error: Authentication Failed');
      console.log('   Username or password is incorrect');
      console.log('');
      console.log('   Solution:');
      console.log('   1. Check username in connection string');
      console.log('   2. Verify password is correct');
      console.log('   3. Re-check credentials in MongoDB Atlas');
    } else if (err.message.includes('getaddrinfo')) {
      console.log('⚠️  Error: Network Error');
      console.log('   Cannot reach MongoDB servers');
      console.log('');
      console.log('   Solution:');
      console.log('   1. Check internet connection');
      console.log('   2. Verify IP is whitelisted in MongoDB Atlas');
      console.log('   3. Check firewall settings');
    } else {
      console.log('⚠️  Error Details:');
      console.log(`   ${err.message}`);
    }
    
    console.log('');
    console.log('📖 Full Setup Guide: MONGODB_ATLAS_SETUP.md');
    process.exit(1);
  });
