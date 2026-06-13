const Clothing = require("../models/Clothing");

exports.getRecentItems = async (req, res) => {
  try {
    const items = await Clothing.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(3);

    res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching recent items:", error);
    res.status(500).json({ message: "Server error" });
  }
};
