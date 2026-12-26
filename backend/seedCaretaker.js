
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Hostel = require('./models/Hostel');
const connectDB = require('./config/db');

dotenv.config();

const seedCaretaker = async () => {
  try {
    await connectDB();

    const nandgiriHostel = await Hostel.findOne({
      code: 'NANDGIRI'
    }).exec();

    if (!nandgiriHostel) {
      console.error('Nandgiri hostel not found');
      return;
    }

    const email = process.env.CARETAKER_EMAIL;
    const password = process.env.CARETAKER_PASSWORD;

    if (!email || !password) {
      console.error('Caretaker credentials missing in .env');
      return;
    }

    const existingUser = await User.findOne({ email }).exec();

    if (existingUser) {
      console.log('User already exists. Nothing seeded.');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const caretaker = new User({
      name: 'Caretaker',
      email,
      password: hashedPassword,
      role: 'caretaker',
      hostel: nandgiriHostel._id,
      roomNumber: null,
      isActive: true
    });

    await caretaker.save();

    console.log('Caretaker account created successfully');
  } catch (error) {
    console.error('Seeding failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
};

seedCaretaker();
