const sharp = require("sharp");

/**
 * Convert RGB to HSV
 */
function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;

  return [h, s * 100, v * 100];
}

function hsvToColorName(h, s, v) {
  // Neutral colors first
  if (v < 20) return "black";
  if (s < 15 && v > 80) return "white";
  if (s < 15) return "grey";

  // 🔴 RED (wrap-around)
  if (h <= 10 || h >= 350) return "red";

  // 🟤 BROWN (low brightness orange)
  if (h > 10 && h <= 30 && s > 20 && v < 70) return "brown";

  // 🟠 ORANGE
  if (h <= 40) return "orange";

  // 🟡 YELLOW
  if (h <= 65) return "yellow";

  // 🟢 GREEN
  if (h <= 160) return "green";

  // 🔵 BLUE
  if (h <= 260) return "blue";

  // 🟣 PURPLE
  if (h <= 300) return "purple";

  return "unknown";
}

async function extractDominantColor(buffer) {
  const image = sharp(buffer);
  const { width, height } = await image.metadata();

  // center crop
  const cropped = image.extract({
    left: Math.floor(width * 0.15),
    top: Math.floor(height * 0.15),
    width: Math.floor(width * 0.7),
    height: Math.floor(height * 0.7),
  });

  const { data } = await cropped
    .resize(50, 50)
    .raw()
    .toBuffer({ resolveWithObject: true });

  let r = 0, g = 0, b = 0;
  for (let i = 0; i < data.length; i += 3) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  }

  const pixelCount = data.length / 3;
  r /= pixelCount;
  g /= pixelCount;
  b /= pixelCount;

  const [h, s, v] = rgbToHsv(r, g, b);
  const color = hsvToColorName(h, s, v);

  return {
    primaryColor: color,
    confidence: color === "unknown" ? 0.4 : 0.85,
  };
}

module.exports = { extractDominantColor };
