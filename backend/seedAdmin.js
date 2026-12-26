
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const connectDB = require('./config/db');

const seedAdmin = async () => {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
    }

    const existingAdmin = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingAdmin) {
      console.log('Admin account already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name: 'HostelFix Admin',
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'admin',
      hostel: null,
      roomNumber: null,
      isActive: true
    });

    console.log('Admin account created successfully');
  } catch (error) {
    console.error('Admin seeding failed:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
