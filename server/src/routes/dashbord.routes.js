const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");

const { getDashboardStats } = require("../controllers/dashboardStats.controller");
const { getRecentItems } = require("../controllers/dashboardRecents.controller");
const { getAnalytics } = require("../controllers/analytics.controller");

router.get("/stats", authMiddleware, getDashboardStats);
router.get("/recent", authMiddleware, getRecentItems);
router.get("/analytics", authMiddleware, getAnalytics);

module.exports = router;