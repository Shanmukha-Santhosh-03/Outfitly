const mongoose = require("mongoose");
const Clothing = require("../models/Clothing");
const User = require("../models/User");
require("dotenv").config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    const user = await User.findOne({ email: "testuser@outfitly.com" });
    if (!user) {
      console.log("Test user not found. Please register first or update script.");
      process.exit(1);
    }

    const userId = user._id;

    // Clear existing test items for this user to avoid clutter
    await Clothing.deleteMany({ userId });

    const now = new Date();
    const twoYearsAgo = new Date(now.getFullYear() - 2, now.getMonth(), now.getDate());
    const eightMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 8, now.getDate());
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

    const items = [
      {
        userId,
        attributes: {
          category: "Top",
          type: "Tshirt",
          primaryColor: "Red",
          condition: "Poor",
        },
        imageUrl: "https://res.cloudinary.com/drku4ogao/image/upload/v1740481230/outfitly/dummy_red_tshirt.jpg",
        usage: { timesWorn: 10, lastWornAt: yesterday }
      },
      {
        userId,
        attributes: {
          category: "Bottom",
          type: "Jeans",
          primaryColor: "Blue",
          condition: "Excellent",
        },
        imageUrl: "https://res.cloudinary.com/drku4ogao/image/upload/v1740481230/outfitly/dummy_blue_jeans.jpg",
        usage: { timesWorn: 1, lastWornAt: twoYearsAgo }
      },
      {
        userId,
        attributes: {
          category: "Outerwear",
          type: "Jacket",
          primaryColor: "Black",
          condition: "Fair",
        },
        imageUrl: "https://res.cloudinary.com/drku4ogao/image/upload/v1740481230/outfitly/dummy_black_jacket.jpg",
        usage: { timesWorn: 2, lastWornAt: eightMonthsAgo }
      },
      {
        userId,
        attributes: {
          category: "Top",
          type: "Shirt",
          primaryColor: "White",
          condition: "Excellent",
        },
        imageUrl: "https://res.cloudinary.com/drku4ogao/image/upload/v1740481230/outfitly/dummy_white_shirt.jpg",
        usage: { timesWorn: 20, lastWornAt: yesterday }
      }
    ];

    await Clothing.insertMany(items);
    console.log("Seed data inserted successfully");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
