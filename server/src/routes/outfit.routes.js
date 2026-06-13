const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const { getOutfits } = require("../controllers/outfit.controller");
const { generateBuildYourLook } = require("../controllers/bulidLook.contorller");

router.post("/build-your-look", authMiddleware, generateBuildYourLook);

router.get("/generate", authMiddleware, getOutfits);

module.exports = router;