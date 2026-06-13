const mongoose = require("mongoose");
const axios = require("axios");
const Clothing = require("../models/Clothing");
const { calculatePackingBudget } = require("../utils/packingLogic.util");
const { analyzeEntireTrip } = require("../services/itinerary.service");
const { getWeatherSummary } = require("../utils/weather.util");


// ✅ NEW: Diverse selection instead of always picking best match
function pickDiverseMatch(targetVector, pool, dayIndex, lastUsedId = null) {
  if (!pool || pool.length === 0) return null;

  // Score all items
  const scored = pool.map(item => {
    const similarity = targetVector.reduce(
      (sum, val, i) => sum + val * item.embedding[i],
      0
    );
    return { item, similarity };
  });

  // Sort by similarity
  scored.sort((a, b) => b.similarity - a.similarity);

  // Take top K (adds variation)
  const topK = scored.slice(0, Math.min(3, scored.length));

  // Avoid repeating yesterday’s item
  let filtered = topK;
  if (lastUsedId) {
    filtered = topK.filter(
      x => x.item._id.toString() !== lastUsedId.toString()
    );
  }

  const finalPool = filtered.length > 0 ? filtered : topK;

  // Rotate instead of always picking best
  return finalPool[dayIndex % finalPool.length].item;
}


exports.planTrip = async (req, res) => {
  try {
    // using 'duration' instead of 'startDate, endDate' based on user feedback
    const { destination, duration, activities, suitcaseSize, packingMode } = req.body;
    const userId = new mongoose.Types.ObjectId(req.userId);

    // 1. Context
    const weather = await getWeatherSummary(destination, duration);
    const tripAnalysis = await analyzeEntireTrip(
      activities,
      weather.description,
      packingMode
    );

    const budget = calculatePackingBudget(duration, suitcaseSize, packingMode);

    // 2. Global embedding (for suitcase selection)
    const globalVectorRes = await axios.get(
      `http://127.0.0.1:8000/embed-text?text=${encodeURIComponent(
        tripAnalysis.globalSearchTerm
      )}`
    );
    const globalVector = globalVectorRes.data.embedding;

    // 3. Pre-select suitcase pools
    const getPool = async (cat, limit) => {
      if (limit <= 0) return [];
      return Clothing.aggregate([
        {
          $vectorSearch: {
            index: "vector_index",
            path: "embedding",
            queryVector: globalVector,
            numCandidates: 50,
            limit: limit,
            filter: {
              userId,
              "attributes.category": cat,
              laundry_status: "Clean",
            },
          },
        },
      ]);
    };

    const suitcaseBottoms = await getPool("Bottom", budget.bottomsLimit);
    const suitcaseTops = await getPool("Top", budget.topsLimit);
    const suitcaseFootwear = await getPool("Footwear", budget.footwearLimit);
    const suitcaseOuterwear = await getPool("Outerwear", budget.outerwearLimit);

    const finalPlan = [];
    const packedItemIds = [];

    // 4. Daily assignment
    for (let i = 0; i < tripAnalysis.dailyVibes.length; i++) {
      const dayData = tripAnalysis.dailyVibes[i];

      const dayVectorRes = await axios.get(
        `http://127.0.0.1:8000/embed-text?text=${encodeURIComponent(
          dayData.search_term
        )}`
      );
      const dayVector = dayVectorRes.data.embedding;

      let selectedTop, selectedBottom, selectedFootwear, selectedOuterwear;

      if (packingMode === "Fresh Look") {
        // 🔥 SAME AS BEFORE (no change)
        const topRes = await findItem(userId, dayVector, "Top", packedItemIds);
        selectedTop = topRes[0] || null;

        const botRes = await findItem(userId, dayVector, "Bottom", packedItemIds);
        selectedBottom =
          botRes[0] || suitcaseBottoms[i % suitcaseBottoms.length];

        if (selectedTop) packedItemIds.push(selectedTop._id);
        if (selectedBottom) packedItemIds.push(selectedBottom._id);

        selectedFootwear = pickDiverseMatch(
             dayVector,
             suitcaseFootwear,
             i,
             finalPlan[i - 1]?.outfit?.footwear?._id
        );
      } else {
        // ✅ NEW LOGIC: Diverse + reuse + vibe matching

        const lastTopId = finalPlan[i - 1]?.outfit?.top?._id;
        const lastBottomId = finalPlan[i - 1]?.outfit?.bottom?._id;
        const lastShoeId = finalPlan[i - 1]?.outfit?.footwear?._id;

        selectedTop = pickDiverseMatch(
          dayVector,
          suitcaseTops,
          i,
          lastTopId
        );

        selectedBottom = pickDiverseMatch(
          dayVector,
          suitcaseBottoms,
          i,
          lastBottomId
        );

        selectedFootwear = pickDiverseMatch(
          dayVector,
          suitcaseFootwear,
          i,
          lastShoeId
        );
      }

      // Outerwear (only if needed)
      selectedOuterwear = dayData.outerwearRequired
        ? pickDiverseMatch(
            dayVector,
            suitcaseOuterwear,
            i,
            finalPlan[i - 1]?.outfit?.outerwear?._id
          )
        : null;

      finalPlan.push({
        day: i + 1,
        activity: activities[i],
        vibe: dayData.search_term,
        outfit: {
          top: selectedTop,
          bottom: selectedBottom,
          footwear: selectedFootwear,
          outerwear: selectedOuterwear,
        },
      });
    }

    res.status(200).json({
      destination,
      weatherForecast: weather.description,
      plan: finalPlan,
      budgetAllocated: budget,
    });
  } catch (error) {
    console.error("PlanTrip Error:", error);
    res.status(500).json({ message: "Error generating plan: " + error.message });
  }
};


// 🔁 Fresh Look helper (unchanged)
async function findItem(userId, queryVector, category, excludedIds = []) {
  const filter = {
    userId,
    "attributes.category": category,
    laundry_status: "Clean",
  };

  if (excludedIds.length > 0) {
    filter["_id"] = { $nin: excludedIds };
  }

  return await Clothing.aggregate([
    {
      $vectorSearch: {
        index: "vector_index",
        path: "embedding",
        queryVector: queryVector,
        numCandidates: 50,
        limit: 1,
        filter: filter,
      },
    },
  ]);
}
