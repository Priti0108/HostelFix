
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const connectDB = require('./config/db');

const seedWorker = async () => {
  try {
    await connectDB();

    const email = process.env.WORKER_EMAIL;
    const password = process.env.WORKER_PASSWORD;

    if (!email || !password) {
      throw new Error('Add WORKER_EMAIL and WORKER_PASSWORD to your .env file');
    }

    const existingWorker = await User.findOne({ email });

    if (existingWorker) {
      console.log('Worker account already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name: 'Maintenance Worker',
      email,
      password: hashedPassword,
      role: 'worker',
      hostel: null,
      roomNumber: null,
      isActive: true
    });

    console.log('Worker account created successfully');
  } catch (error) {
    console.error('Worker seeding failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
};

seedWorker();
