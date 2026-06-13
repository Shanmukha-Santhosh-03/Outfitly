const Clothing = require("../models/Clothing");
const { optimizeWardrobe } = require("./optimization.service");

exports.generateOutfits = async (userId) => {
  const items = await Clothing.find({ userId });

  const inventory = {
    top: items.filter((i) => i.attributes?.category === "Top"),
    bottom: items.filter((i) => i.attributes?.category === "Bottom"),
    outerwear: items.filter((i) => i.attributes?.category === "Outerwear"),
    footwear: items.filter((i) => i.attributes?.category === "Footwear")
  };

  if (!inventory.top?.length || !inventory.bottom?.length) {
     return [];
  }

  // Determine Daily context (can be dynamic based on weather API later)
  const dailyContext = {
     mood: "Creative",
     occasion: "Casual",
     weather: "All"
  };

  const optimizedOutfits = optimizeWardrobe(inventory, dailyContext);
  
  return optimizedOutfits;
};
