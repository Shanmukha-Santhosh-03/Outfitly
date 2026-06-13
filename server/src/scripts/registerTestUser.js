const mongoose = require("mongoose");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const registerTestUser = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const existingUser = await User.findOne({ email: "testuser@outfitly.com" });
    if (existingUser) {
      console.log("Test user already exists");
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    await User.create({
      name: "Test User",
      email: "testuser@outfitly.com",
      password: hashedPassword,
    });

    console.log("Test user registered successfully");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

registerTestUser();
