const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { 
  getPurgeRecommendations, 
  markAsWorn, 
  markForDonation, 
  purgeItem 
} = require("../controllers/purge.controller");

// PROTECT ALL PURGE ROUTES
router.use(authMiddleware);

// Get current recommendations
router.get("/recommendations", getPurgeRecommendations);

// Update item metrics
router.post("/wear/:id", markAsWorn);
router.post("/donate/:id", markForDonation);
router.delete("/purge/:id", purgeItem);

module.exports = router;
