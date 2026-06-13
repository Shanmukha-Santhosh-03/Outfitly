const Clothing = require("../models/Clothing");

/**
 * Calculates recommendations for the Purge Engine based on usage and condition.
 */
exports.getPurgeRecommendations = async (req, res) => {
  try {
    const items = await Clothing.find({ userId: req.userId, "usage.markedForDonation": false });

    const thresholdMonths = parseInt(req.query.inactivityThreshold) || 12;
    const reviewThresholdMonths = thresholdMonths / 2;

    const now = new Date();
    const donateThresholdDate = new Date();
    donateThresholdDate.setMonth(now.getMonth() - thresholdMonths);
    
    const reviewThresholdDate = new Date();
    reviewThresholdDate.setMonth(now.getMonth() - reviewThresholdMonths);

    const recommendations = items.map((item) => {
      const lastWorn = item.usage.lastWornAt ? new Date(item.usage.lastWornAt) : new Date(item.createdAt);
      const condition = item.attributes.condition || "Good";
      const timesWorn = item.usage.timesWorn || 0;

      let suggestion = "Keep";
      let reason = "This item is regularly used and in good condition.";
      let priority = 0;

      // 1. Purge Logic: Poor Condition
      if (condition === "Poor") {
        suggestion = "Purge";
        reason = "Item is in poor condition. Consider recycling or disposal.";
        priority = 3;
      } 
      // 2. Donation Logic: Not worn for threshold+ months and in good condition
      else if (lastWorn < donateThresholdDate && (condition === "Good" || condition === "Excellent")) {
        suggestion = "Donate";
        reason = `You haven't worn this in over ${thresholdMonths} months. It's in great shape for donation!`;
        priority = 2;
      }
      // 3. Review Logic: Not worn for threshold/2+ months or very low usage
      else if (lastWorn < reviewThresholdDate || (timesWorn < 3 && item.createdAt < reviewThresholdDate)) {
        suggestion = "Review";
        reason = `Low usage in the last ${reviewThresholdMonths} months. Does this still fit your style?`;
        priority = 1;
      }

      return {
        ...item._doc,
        recommendation: {
          suggestion,
          reason,
          priority
        }
      };
    });

    // Sort by priority (Purge first, then Donate, then Review, then Keep)
    recommendations.sort((a, b) => b.recommendation.priority - a.recommendation.priority);

    res.status(200).json(recommendations);
  } catch (error) {
    console.error("getPurgeRecommendations error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Marks an item as worn (updates lastWornAt and increments timesWorn).
 */
exports.markAsWorn = async (req, res) => {
  try {
    const item = await Clothing.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { 
        $inc: { "usage.timesWorn": 1 },
        $set: { "usage.lastWornAt": new Date() }
      },
      { new: true }
    );

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.status(200).json({ message: "Usage metrics updated", item });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Marks an item for donation.
 */
exports.markForDonation = async (req, res) => {
  try {
    const item = await Clothing.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: { "usage.markedForDonation": true } },
      { new: true }
    );

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.status(200).json({ message: "Item marked for donation", item });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Removes an item (Purge).
 */
exports.purgeItem = async (req, res) => {
  try {
    const item = await Clothing.findOneAndDelete({ _id: req.params.id, userId: req.userId });

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.status(200).json({ message: "Item purged successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
