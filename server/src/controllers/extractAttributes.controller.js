const cloudinary = require("../config/cloudinary");
const { extractDominantColor } = require("../utils/color.sharp.util");
const { predictClothingType } = require("../services/ml.service");
const { deriveCategory } = require("../utils/category.util");

exports.extractAttributes = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    // 1️⃣ Color extraction (sharp)
    const colorResult = await extractDominantColor(req.file.buffer);
    // { primaryColor, confidence }

    // 2️⃣ ML type extraction (FastAPI)
    const mlResult = await predictClothingType(req.file.buffer);
    // { type, confidence }

    if (mlResult.type === "Dress") {
      mlResult.type = "Tshirt";
    }

    // 3️⃣ Category derivation (rule-based)
    const category = deriveCategory(mlResult.type);

    // 4️⃣ Upload image to Cloudinary (storage only)
    cloudinary.uploader
      .upload_stream({ folder: "outfitly" }, (error, uploadResult) => {
        if (error) {
          return res.status(500).json({ message: "Image upload failed" });
        }

        return res.status(200).json({
          attributes: {
            type: mlResult.type,
            category,
            primaryColor: colorResult.primaryColor,
            secondaryColor: null, // future-safe
          },
          confidence: {
            type: mlResult.confidence,
            color: colorResult.confidence,
          },
          imageUrl: uploadResult.secure_url,
        });
      })
      .end(req.file.buffer);
  } catch (error) {
    console.error("extractAttributes error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
