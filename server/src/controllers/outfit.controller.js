const { generateOutfits } = require("../services/outfit.service");

exports.getOutfits = async (req, res) => {
  try {
    const outfits = await generateOutfits(req.userId);
    res.status(200).json(outfits);
  } catch (error) {
    res.status(500).json({ message: "Failed to generate outfits" });
  }
};
