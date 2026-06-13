const Clothing = require("../models/Clothing");
const axios = require("axios");
const FormData = require("form-data");

exports.addClothingItem = async (req, res) => {
  try {
    const { attributes, imageUrl, confidence } = req.body;

    // 1️⃣ Basic request validation
    if (!attributes || !imageUrl) {
      return res.status(400).json({
        message: "attributes and imageUrl are required",
      });
    }

    const {
      type,
      category,
      primaryColor,
      secondaryColor,
      pattern,
      style,
      season,
      fit,
      condition,
    } = attributes;

    // 2️⃣ Required attribute validation
    if (!type || !category || !primaryColor) {
      return res.status(400).json({
        message: "type, category, and primaryColor are required",
      });
    }

    const description = `
      ${fit} ${Array.isArray(season) ? season.join(" ") : season} 
      ${Array.isArray(style) ? style.join(" ") : style} ${pattern} 
      ${primaryColor} ${type}
    `.trim();
    // 3️⃣ Create clothing item
    let embedding = [];
    const item = await Clothing.create({
      userId: req.userId,

      attributes: {
        type,
        category,
        primaryColor,
        secondaryColor: secondaryColor ?? null,
        pattern: pattern ?? "Solid",
        style: style ?? "Casual",
        season: season ?? "All",
        fit: fit ?? "Regular",
        condition: condition ?? "Good",
      },

      embedding: embedding,

      confidence: {
        type: confidence?.type ?? null,
        color: confidence?.color ?? null,
        pattern: confidence?.pattern ?? null,
      },

      usage: {
        timesWorn: 0,
        lastWornAt: null,
        markedForDonation: false,
      },
      
      laundry_status: "Clean",
      imageUrl,
      
    });

    return res.status(201).json({
      message: "Clothing item saved successfully",
      item,
    });
  } catch (error) {
    console.error("addClothingItem error:", error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};

exports.getWardrobeItems = async (req, res) => {
  try {
    const items = await Clothing.find({ userId: req.userId });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteClothingItem = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const item = await Clothing.findOneAndDelete({ _id: id, userId });

    if (!item) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    return res.status(200).json({ message: "Item removed from wardrobe" });
  } catch (error) {
    console.error("deleteClothingItem error:", error);
    return res.status(500).json({ message: "Server error during removal" });
  }
};

exports.updateClothingItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { attributes, laundry_status } = req.body;
    const userId = req.userId;

    const item = await Clothing.findOneAndUpdate(
      { _id: id, userId },
      { $set: { attributes, laundry_status } },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Clothing item not found" });
    }

    return res.status(200).json({ message: "Item updated successfully", item });
  } catch (error) {
    console.error("updateClothingItem error:", error);
    return res.status(500).json({ message: "Server error during update" });
  }
};
