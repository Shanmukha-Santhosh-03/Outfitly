const Clothing = require("../models/Clothing");
const { optimizeWardrobe } = require("../services/optimization.service");
const { generateOutfitDescription } = require("../services/gemini.service");

async function getAllUserInventory(userId) {
  const allClothes = await Clothing.find({ userId });
  return {
    top: allClothes.filter(c => c.attributes?.category === "Top"),
    bottom: allClothes.filter(c => c.attributes?.category === "Bottom"),
    outerwear: allClothes.filter(c => c.attributes?.category === "Outerwear"),
    footwear: allClothes.filter(c => c.attributes?.category === "Footwear"),
  };
}

exports.generateBuildYourLook = async (req, res) => {
  try {
    const preferences = req.body;
    const userId = req.userId;

    const inventory = await getAllUserInventory(userId);

    // Extract context — mood now comes from client payload
    const mood = preferences?.mood || "Confident";
    const occasion = preferences?.occasion || preferences?.top?.style?.[0] || "Casual";
    const weatherList = preferences?.top?.season || [];
    const weather = preferences?.weather || (weatherList.length > 0 ? weatherList[0] : "All");

    const aiParams = { mood, occasion, weather };

    const optimizedOutfits = optimizeWardrobe(inventory, aiParams);

    if (optimizedOutfits.length === 0) {
      return res.status(400).json({
        message: "Not enough items. You need at least one Top and one Bottom in your wardrobe.",
      });
    }

    // Enrich top 3 outfits with Gemini description (in parallel, with fallback)
    const enriched = await Promise.all(
      optimizedOutfits.slice(0, 5).map(async (outfit) => {
        let description = "";
        try {
          description = await generateOutfitDescription(outfit, mood, occasion, weather);
        } catch {
          description = `${mood} look for a ${occasion} setting.`;
        }
        return { ...outfit, description };
      })
    );

    res.json(enriched);
  } catch (error) {
    console.error("Optimize Look Error:", error);
    res.status(500).json({
      message: "Server error while generating outfit.",
      detail: error.message,
    });
  }
};
