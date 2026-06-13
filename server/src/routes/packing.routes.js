const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const { planTrip } = require("../controllers/packing.controller");

router.post("/generate", authMiddleware, planTrip);

module.exports = router;
