const express = require("express");
const router = express.Router()
const { testGemini } = require("../controllers/ai.controller");
const authMiddleware = require("../middleware/auth.middleware");


router.post("/generate", authMiddleware ,testGemini)

module.exports = router