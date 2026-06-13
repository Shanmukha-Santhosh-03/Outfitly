const express = require("express");
const router = express.Router();

const {
  analyzePurchase,
} = require("../controllers/smartPurchase.controller");

const authMiddleware = require("../middleware/auth.middleware");

router.post("/analyze", authMiddleware, analyzePurchase);

module.exports = router;