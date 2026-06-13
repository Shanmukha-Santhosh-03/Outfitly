const Clothing = require("../models/Clothing");
const { analyzeSmartPurchase } = require("../services/smartPurchase.service");

exports.analyzePurchase = async (req, res) => {
  try {
    const { attributes, imageUrl } = req.body;

    if (!attributes) {
      return res.status(400).json({
        message: "attributes are required",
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
    } = attributes;

    if (!type || !category || !primaryColor) {
      return res.status(400).json({
        message: "type, category, and primaryColor are required",
      });
    }

    // 🔹 Clean new item attributes
    const newItem = {
      ...attributes,
      imageUrl,
    };

    // 🔹 Fetch user's wardrobe
    const wardrobeItems = await Clothing.find({
      userId: req.userId,
    });

    // 🔹 Extract attributes only
    const wardrobe = wardrobeItems.map((item) => ({
      ...item.attributes,
      imageUrl: item.imageUrl,
    }));

    // 🔹 Run Smart Purchase Analysis
    const analysis = analyzeSmartPurchase(newItem, wardrobe);

    return res.status(200).json({
      message: "Smart purchase analysis complete",
      analysis,
    });
  } catch (error) {
    console.error("smartPurchaseController error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};
