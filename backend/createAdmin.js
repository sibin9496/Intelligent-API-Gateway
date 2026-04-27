import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mockDbPath = path.join(__dirname, 'data', 'testUsers.json');

const createAdmin = async () => {
  try {
    const email = 'superadmin@apigateway.com';
    const passwordOriginal = 'SuperAdmin123!';
    const username = 'superadmin';

    const hashedPassword = await bcrypt.hash(passwordOriginal, 10);

    // 1. Create in MockDB (JSON fallback)
    if (fs.existsSync(mockDbPath)) {
      let fileData = fs.readFileSync(mockDbPath, 'utf-8');
      if (fileData.charCodeAt(0) === 0xFEFF) fileData = fileData.slice(1);
      const mockUsers = JSON.parse(fileData);
      
      const exists = mockUsers.find(u => u.email === email);
      if (!exists) {
        mockUsers.push({
          _id: Date.now().toString(),
          username,
          email,
          password: hashedPassword,
          role: 'admin',
          isActive: true,
          plan: 'pro',
          createdAt: new Date().toISOString()
        });
        fs.writeFileSync(mockDbPath, JSON.stringify(mockUsers, null, 2), 'utf-8');
        console.log('✅ Local testUsers.json admin created.');
      } else {
        console.log('⚠️  Admin already exists in testUsers.json');
      }
    }

    // 2. Create in MongoDB Atlas
    if (process.env.MONGO_URI) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('📡 Connected to MongoDB Atlas...');
      
      const adminExists = await User.findOne({ email });
      if (!adminExists) {
        await User.create({
          username,
          email,
          password: hashedPassword,
          role: 'admin',
          isActive: true,
          plan: 'pro'
        });
        console.log('✅ MongoDB Atlas admin created.');
      } else {
        console.log('⚠️  Admin already exists in MongoDB Atlas');
      }
      mongoose.connection.close();
    }

    console.log('\n=======================================');
    console.log('🌟 ADMIN ACCOUNT SUCCESSFULLY CREATED! 🌟');
    console.log('=======================================');
    console.log(`Email:    ${email}`);
    console.log(`Username: ${username}`);
    console.log(`Password: ${passwordOriginal}`);
    console.log('=======================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
