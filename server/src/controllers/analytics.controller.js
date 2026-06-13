const Clothing = require("../models/Clothing");
const { generateWardrobeGaps } = require("../services/gemini.service");

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.userId;

    // 1. Fetch all items for this user
    const items = await Clothing.find({ userId });

    if (items.length === 0) {
      return res.status(200).json({
        totalItems: 0,
        mostWornColor: "None",
        topCategory: "None",
        utilization: 0,
        categoryBreakdown: [],
        seasonalCoverage: [],
        mostWornItem: null,
        wardrobeGaps: ["Add some clothes to your wardrobe to get AI insights!"]
      });
    }

    // 2. Basic Stats
    const totalItems = items.length;
    
    // Category Breakdown
    const categories = ["Top", "Bottom", "Outerwear", "Footwear"];
    const categoryCounts = items.reduce((acc, item) => {
      const cat = item.attributes?.category || "Other";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    const categoryBreakdown = categories.map(cat => ({
      name: cat,
      count: categoryCounts[cat] || 0,
      pct: totalItems > 0 ? `${Math.round(((categoryCounts[cat] || 0) / totalItems) * 100)}%` : "0%"
    }));

    const topCategory = Object.entries(categoryCounts).sort((a,b) => b[1] - a[1])[0][0];

    // Color Stats
    const colorCounts = items.reduce((acc, item) => {
      const color = item.attributes?.primaryColor || "Mixed";
      acc[color] = (acc[color] || 0) + 1;
      return acc;
    }, {});
    const mostWornColor = Object.entries(colorCounts).sort((a,b) => b[1] - a[1])[0][0];

    // Seasonal Coverage
    const seasonalCounts = { Summer: 0, Winter: 0, All: 0 };
    items.forEach(item => {
      item.attributes?.season?.forEach(s => {
        if (seasonalCounts.hasOwnProperty(s)) seasonalCounts[s]++;
      });
    });
    
    const seasonalCoverage = [
      { season: "Summer", score: Math.min(100, Math.round((seasonalCounts.Summer / (totalItems || 1)) * 200)) },
      { season: "Winter", score: Math.min(100, Math.round((seasonalCounts.Winter / (totalItems || 1)) * 200)) },
      { season: "All-Season", score: Math.min(100, Math.round((seasonalCounts.All / (totalItems || 1)) * 100)) }
    ];

    // Most Worn Item
    const sortedByWorn = [...items].sort((a, b) => (b.usage?.timesWorn || 0) - (a.usage?.timesWorn || 0));
    const mostWornItem = sortedByWorn[0].usage?.timesWorn > 0 ? sortedByWorn[0] : null;

    // Utilization
    const wornAtLeastOnce = items.filter(i => (i.usage?.timesWorn || 0) > 0).length;
    const utilization = Math.round((wornAtLeastOnce / totalItems) * 100);

    // 3. AI Wardrobe Gaps
    // Prepare a summary for Gemini
    const wardrobeSummary = categoryBreakdown.map(c => `${c.count} ${c.name}s`);
    const mostWornTypes = [...new Set(sortedByWorn.slice(0, 5).map(i => i.attributes?.type))];
    
    let wardrobeGaps = [];
    try {
      wardrobeGaps = await generateWardrobeGaps(wardrobeSummary, mostWornTypes);
    } catch (err) {
      console.error("AI Gaps Error:", err);
      wardrobeGaps = ["Try adding more variety to your wardrobe for better AI insights."];
    }

    res.status(200).json({
      totalItems,
      mostWornColor,
      topCategory,
      utilization,
      categoryBreakdown,
      seasonalCoverage,
      mostWornItem,
      wardrobeGaps
    });

  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ message: "Server error calculating analytics" });
  }
};
