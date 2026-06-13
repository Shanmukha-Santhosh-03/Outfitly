const basicColors = [
  { name: "black", r: 0, g: 0, b: 0 },
  { name: "white", r: 255, g: 255, b: 255 },
  { name: "grey", r: 128, g: 128, b: 128 },
  { name: "red", r: 255, g: 0, b: 0 },
  { name: "green", r: 0, g: 128, b: 0 },
  { name: "blue", r: 0, g: 0, b: 255 },
  { name: "brown", r: 165, g: 42, b: 42 },
  { name: "yellow", r: 255, g: 255, b: 0 },
];

const hexToRgb = (hex) => {
  const cleanHex = hex.replace("#", "");
  const bigint = parseInt(cleanHex, 16);

  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

const distance = (c1, c2) => {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) +
    Math.pow(c1.g - c2.g, 2) +
    Math.pow(c1.b - c2.b, 2)
  );
};

exports.getColorNameFromHex = (hex) => {
  const rgb = hexToRgb(hex);

  let closest = basicColors[0];
  let minDistance = Infinity;

  for (let color of basicColors) {
    const d = distance(rgb, color);
    if (d < minDistance) {
      minDistance = d;
      closest = color;
    }
  }

  return closest.name;
};