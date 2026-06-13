const Clothing = require("../models/Clothing");

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId;

    // Total items
    const totalItems = await Clothing.countDocuments({ userId });

    // Tops
    const tops = await Clothing.countDocuments({
      userId,
      "attributes.category": "Top",
    });

    // Bottoms
    const bottoms = await Clothing.countDocuments({
      userId,
      "attributes.category": "Bottom",
    });

    // Accessories (0 for now)
    const accessories = 0;

    res.status(200).json({
      totalItems,
      tops,
      bottoms,
      accessories,
    });

  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Server error" });
  }
};
