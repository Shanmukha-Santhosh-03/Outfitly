/**
 * Derive high-level category from ML-predicted clothing type
 * @param {string} type
 * @returns {"Top" | "Bottom" | "Outerwear" | "Footwear"}
 */
function deriveCategory(type) {
  if (!type) return null;

  switch (type) {
    // 👕 TOPS
    case "Shirt":
    case "Tshirt":
    case "Polo":
    case "Sweater":
    case "Hoodie":
      return "Top";

    // 👖 BOTTOMS
    case "Jeans":
    case "Trousers":
    case "Shorts":
    case "Skirt":
      return "Bottom";

    // 🧥 OUTERWEAR
    case "Blazer":
    case "Coat":
    case "Jacket":
    case "DenimJacket":
    case "SportsJacket":
      return "Outerwear";

    // 👗 DRESSES (treat as Top for outfit logic, v1 decision)
    case "Dress":
      return "Top";

    default:
      // safe fallback
      return "Top";
  }
}

module.exports = { deriveCategory };
