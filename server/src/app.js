const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const authMiddleware = require("./middleware/auth.middleware");
const wardrobeRoutes = require("./routes/wardrobe.routes");
const outfitRoutes = require("./routes/outfit.routes");
const dashboardRoutes = require("./routes/dashbord.routes");
const aiRoutes = require("./routes/ai.routes");
const smartPurchaseRoutes = require("./routes/smartPurchase.routes");
const packingRoutes = require("./routes/packing.routes");
const userRoutes = require("./routes/user.routes");
const purgeRoutes = require("./routes/purge.routes");

require("dotenv").config()

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Outfitly API running");
});

app.use("/api/auth",authRoutes);

app.use("/api/wardrobe", wardrobeRoutes);

app.use("/api/outfits", outfitRoutes);

app.get("/api/test/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Access granted",
    userId: req.userId,
  });
});

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/ai", aiRoutes);

app.use("/api/smart-purchase", smartPurchaseRoutes);

app.use("/api/packing", packingRoutes);

app.use("/api/user", userRoutes);

app.use("/api/purge", purgeRoutes);

module.exports = app;
