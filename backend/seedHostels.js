
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hostel = require("./models/Hostel");

const hostels = [
  { name: "Nandgiri", code: "NANDGIRI" },
  { name: "Sahyadri", code: "SAHYADRI" },
  { name: "Krishna", code: "KRISHNA" },
  { name: "Godavari", code: "GODAVARI" }
];

const seedHostels = async () => {
  try {
    await connectDB();

    for (const hostel of hostels) {
      await Hostel.updateOne(
        { code: hostel.code },
        { $setOnInsert: hostel },
        { upsert: true }
      );
    }

    console.log("Four hostels added successfully!");

  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

seedHostels();
