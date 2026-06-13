const mongoose = require("mongoose");

const clothingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // 🧥 STATIC ATTRIBUTES (from image extraction + confirmation)
    attributes: {
      category: {
        type: String,
        enum: ["Top", "Bottom", "Outerwear", "Footwear"],
        default: null,
      },
      type: {
        type: String, // Shirt, TShirt, Jeans, etc.
        required: true,
      },
      primaryColor: {
        type: String,
        required: true,
      },
      secondaryColor: {
        type: String,
        default: null,
      },
      pattern: {
        type: String,
        enum: ["Solid", "Striped", "Printed", "Checked"],
        default: "Solid",
        required: true,
      },
      style: {
        type: [
          {
            type: String,
            enum: ["Casual", "Formal", "Party", "Ethnic"],
          },
        ],
        default: ["Casual"],
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "At least one style is required",
        },
      },

      season: {
        type: [
          {
            type: String,
            enum: ["Summer", "Winter", "All"],
          },
        ],
        default: ["All"],
        validate: {
          validator: function (value) {
            return value.length > 0;
          },
          message: "At least one season is required",
        },
      },
      fit: {
        type: String,
        enum: ["Slim", "Regular", "Oversized"],
        default: "Regular",
        required: true,
      },
      condition: {
        type: String,
        enum: ["Poor", "Fair", "Good", "Excellent"],
        default: "Good",
      },
    },
    embedding: {
      type: [Number],
      default: [],
    },
    laundry_status: {
      type: String,
      enum: ["Clean", "Dirty", "In Laundry", "Packed"],
      default: "Clean",
    },
    // 📊 USAGE (dynamic, over time)
    usage: {
      timesWorn: {
        type: Number,
        default: 0,
      },
      lastWornAt: {
        type: Date,
        default: null,
      },
      markedForDonation: {
        type: Boolean,
        default: false,
      },
    },

    // 🧠 Confidence from extraction
    confidence: {
      type: {
        type: Number,
      },
      color: {
        type: Number,
      },
    },

    // 🖼️ Image
    imageUrl: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

clothingSchema.index({ userId: 1 });
clothingSchema.index({ "attributes.category": 1 });
clothingSchema.index({ "attributes.style": 1 });
clothingSchema.index({ "attributes.season": 1 });

module.exports = mongoose.model("Clothing", clothingSchema);
