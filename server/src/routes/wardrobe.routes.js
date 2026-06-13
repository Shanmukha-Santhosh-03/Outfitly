const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

const {
  addClothingItem,
  getWardrobeItems,
  deleteClothingItem,
  updateClothingItem,
} = require("../controllers/wardrobe.controller");

const {
  extractAttributes,
} = require("../controllers/extractAttributes.controller");

router.post(
  "/extract-attributes",
  authMiddleware,
  upload.single("image"),
  extractAttributes
);
  
router.post(
  "/addCloth",
  authMiddleware,
  addClothingItem
);


router.get("/getWardrobe", authMiddleware, getWardrobeItems);

router.put("/:id", authMiddleware, updateClothingItem);

router.delete("/:id", authMiddleware, deleteClothingItem);

module.exports = router;
