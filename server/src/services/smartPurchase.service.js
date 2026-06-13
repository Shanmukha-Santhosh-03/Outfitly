function isExactDuplicate(newItem, existingItem) {
  return (
    newItem.type === existingItem.type &&
    newItem.category === existingItem.category &&
    newItem.primaryColor === existingItem.primaryColor &&
    newItem.pattern === existingItem.pattern &&
    newItem.fit === existingItem.fit
  );
}

function similarityScore(newItem, existingItem) {
  let score = 0;

  if (newItem.type === existingItem.type) score += 3;
  if (newItem.category === existingItem.category) score += 2;
  if (newItem.primaryColor === existingItem.primaryColor) score += 2;
  if (newItem.pattern === existingItem.pattern) score += 1;

  const newStyles = Array.isArray(newItem.style)
    ? newItem.style
    : [newItem.style];

  const existingStyles = Array.isArray(existingItem.style)
    ? existingItem.style
    : [existingItem.style];

  const overlap = newStyles.filter((s) => existingStyles.includes(s));

  score += overlap.length * 2;

  return score;
}

function isCategoryCompatible(newItem, existingItem) {
  if (newItem.category === "Top" && existingItem.category === "Bottom")
    return true;

  if (newItem.category === "Bottom" && existingItem.category === "Top")
    return true;

  if (newItem.category === "Outerwear") return true;

  return false;
}

const colorMap = {
  black: ["white","grey","blue","beige","orange","red","yellow","green","purple"],
  white: ["black","blue","brown"],
  blue: ["white","black","grey","orange","red","yellow","green","purple"],
  grey: ["black","white"],
  red: ["black","white","blue"],
  green: ["black","white","blue"],
  yellow: ["black","white","blue"],
  purple: ["black","white","blue"],
  orange: ["black","white","blue"],
};

function isColorCompatible(newItem, existingItem) {
  return (
    colorMap[newItem.primaryColor]?.includes(existingItem.primaryColor) || false
  );
}

function calculateCompatibility(newItem, wardrobe) {
  let compatibleCount = 0;

  wardrobe.forEach((item) => {
    if (
      isCategoryCompatible(newItem, item) &&
      isColorCompatible(newItem, item)
    ) {
      compatibleCount++;
    }
  });

  return compatibleCount;
}

function detectGap(newItem, wardrobe) {
  const similar = wardrobe.filter(
    (item) =>
      item.category === newItem.category && item.style === newItem.style,
  );

  return similar.length === 0 ? 1 : 0;
}

function redundancyPenalty(newItem, wardrobe) {
  let count = 0;

  wardrobe.forEach((item) => {
    if (similarityScore(newItem, item) >= 6) {
      count++;
    }
  });

  return count;
}

function calculateWardrobeFitScore(newItem, wardrobe) {
  const compatibility = calculateCompatibility(newItem, wardrobe);
  const gap = detectGap(newItem, wardrobe);
  const redundancy = redundancyPenalty(newItem, wardrobe);

  const rawScore = compatibility * 4 + gap * 15 - redundancy * 8;

  return Math.max(0, Math.min(100, rawScore));
}

/* -----------------------------------------
   NEW: Outfit combination estimator
   ----------------------------------------- */
function estimateOutfitIncrease(newItem, wardrobe) {

  let tops = wardrobe.filter((i) => i.category === "Top").length;
  let bottoms = wardrobe.filter((i) => i.category === "Bottom").length;

  const currentOutfits = tops * bottoms;

  if (newItem.category === "Top") tops++;
  if (newItem.category === "Bottom") bottoms++;

  const newOutfits = tops * bottoms;

  return newOutfits - currentOutfits;
}

function generateOutfits(newItem, wardrobe) {
  const outfits = [];

  wardrobe.forEach((item) => {
    if (
      isCategoryCompatible(newItem, item) &&
      isColorCompatible(newItem, item)
    ) {
      outfits.push({
        top: {
          type: newItem.type,
          primaryColor: newItem.primaryColor,
          imageUrl: newItem.imageUrl || null,
        },
        bottom: {
          type: item.type,
          primaryColor: item.primaryColor,
          imageUrl: item.imageUrl,
        },
        confidence: 80,
      });
    }
  });

  return outfits.slice(0, 5);
}

function analyzeSmartPurchase(newItem, wardrobe) {
  const exactDuplicate = wardrobe.some((item) =>
    isExactDuplicate(newItem, item),
  );

  const fitScore = calculateWardrobeFitScore(newItem, wardrobe);

  const outfits = generateOutfits(newItem, wardrobe);

  /* NEW FEATURE */
  const outfitIncrease = estimateOutfitIncrease(newItem, wardrobe);

  let recommendation = "BUY";
  let reason = null;

  if (exactDuplicate) {
    recommendation = "NOT_RECOMMENDED";
    reason = "You already own this exact item.";
  } 
  else if (fitScore < 40) {
    recommendation = "NOT_RECOMMENDED";
    reason = "Low compatibility with your wardrobe.";
  }
  else if (outfitIncrease === 0) {
    recommendation = "NOT_RECOMMENDED";
    reason = "This item does not create new outfit combinations.";
  }

  return {
    wardrobeFitScore: fitScore,
    outfitsCreated: outfitIncrease,
    outfits,
    recommendation,
    reason,
    duplicate: exactDuplicate,
  };
}

module.exports = {
  analyzeSmartPurchase,
};