#!/usr/bin/env node

/**
 * System Status Checker
 * Verifies all components are properly configured
 */

import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import net from 'net';

const __dirname = process.cwd();

console.clear();
console.log('═══════════════════════════════════════════════════════');
console.log('  🔍 System Health Check');
console.log('═══════════════════════════════════════════════════════\n');

let allGood = true;

// Check 1: .env files
console.log('1️⃣  Checking Configuration Files...');
const backendEnv = path.join(__dirname, 'backend', '.env');
const frontendEnv = path.join(__dirname, 'frontend', '.env');

if (fs.existsSync(backendEnv)) {
  console.log('   ✅ backend/.env exists');
  const content = fs.readFileSync(backendEnv, 'utf8');
  if (content.includes('MONGO_URI')) {
    console.log('   ✅ MONGO_URI configured');
  } else {
    console.log('   ❌ MONGO_URI missing in backend/.env');
    allGood = false;
  }
} else {
  console.log('   ❌ backend/.env not found');
  allGood = false;
}

if (fs.existsSync(frontendEnv)) {
  console.log('   ✅ frontend/.env exists');
  const content = fs.readFileSync(frontendEnv, 'utf8');
  if (content.includes('VITE_API_URL')) {
    console.log('   ✅ VITE_API_URL configured');
  } else {
    console.log('   ❌ VITE_API_URL missing in frontend/.env');
    allGood = false;
  }
} else {
  console.log('   ❌ frontend/.env not found');
  allGood = false;
}

// Check 2: Node modules
console.log('\n2️⃣  Checking Dependencies...');
const backendModules = path.join(__dirname, 'backend', 'node_modules');
const frontendModules = path.join(__dirname, 'frontend', 'node_modules');

if (fs.existsSync(backendModules)) {
  console.log('   ✅ backend/node_modules exists');
} else {
  console.log('   ⚠️  backend/node_modules missing');
  console.log('      Run: cd backend && npm install');
  allGood = false;
}

if (fs.existsSync(frontendModules)) {
  console.log('   ✅ frontend/node_modules exists');
} else {
  console.log('   ⚠️  frontend/node_modules missing');
  console.log('      Run: cd frontend && npm install');
  allGood = false;
}

// Check 3: Port availability
console.log('\n3️⃣  Checking Ports...');
const checkPort = (port) => {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(false);
      } else {
        resolve(true);
      }
    });
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port);
  });
};

await checkPort(5050).then(available => {
  if (available) {
    console.log('   ✅ Port 5050 available (Backend)');
  } else {
    console.log('   ❌ Port 5050 in use');
    console.log('      Run: netstat -ano | findstr :5050');
    allGood = false;
  }
});

await checkPort(5173).then(available => {
  if (available) {
    console.log('   ✅ Port 5173 available (Frontend)');
  } else {
    console.log('   ❌ Port 5173 in use');
    console.log('      Run: netstat -ano | findstr :5173');
    allGood = false;
  }
});

// Check 4: MongoDB URI format
console.log('\n4️⃣  Checking MongoDB Configuration...');
const backendEnvContent = fs.readFileSync(backendEnv, 'utf8');
const mongoUri = backendEnvContent
  .split('\n')
  .find(line => line.startsWith('MONGO_URI='))
  ?.split('=')[1];

if (mongoUri) {
  if (mongoUri.includes('mongodb+srv://')) {
    console.log('   ✅ MongoDB URI format correct (Atlas)');
  } else if (mongoUri.includes('mongodb://')) {
    console.log('   ✅ MongoDB URI format correct (Local)');
  } else {
    console.log('   ❌ Invalid MongoDB URI format');
    allGood = false;
  }
} else {
  console.log('   ❌ MONGO_URI not configured');
  allGood = false;
}

// Summary
console.log('\n═══════════════════════════════════════════════════════');

if (allGood) {
  console.log('  ✅ All systems ready!');
  console.log('\n  Next steps:');
  console.log('  1. Open Terminal 1: cd backend && npm run dev');
  console.log('  2. Open Terminal 2: cd frontend && npm run dev');
  console.log('  3. Open Browser: http://localhost:5173');
  console.log('\n  Or run: start-all.bat (Windows)');
} else {
  console.log('  ⚠️  Some issues found. See above.');
  console.log('\n  Please fix the issues and try again.');
  console.log('\n  Documentation:');
  console.log('  - COMPLETE_SETUP_GUIDE.md');
  console.log('  - MONGODB_ATLAS_SETUP.md');
}

console.log('═══════════════════════════════════════════════════════\n');
