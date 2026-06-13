const Clothing = require("../models/Clothing");
const { SCORING_WEIGHTS } = require("../config/scoring.weights");

const applyExclusion = (items, preferences) => {
  if (!preferences) return items;

  const { exclude } = preferences;

  return items.filter((item) => {
    const type = item.attributes?.type?.toLowerCase();
    const color = item.attributes?.primaryColor?.toLowerCase();

    if (
      exclude?.type &&
      exclude.type.map((t) => t.toLowerCase()).includes(type)
    ) {
      return false;
    }

    if (
      exclude?.color &&
      exclude.color.map((c) => c.toLowerCase()).includes(color)
    ) {
      return false;
    }

    return true;
  });
};

const applyStrictInclude = (items, preferences) => {
  if (!preferences?.include) return [];

  const { include } = preferences;

  if (!include.type && !include.color) return [];

  return items.filter((item) => {
    const type = item.attributes?.type?.toLowerCase();
    const color = item.attributes?.primaryColor?.toLowerCase();

    const typeMatch =
      !include.type || include.type.map((t) => t.toLowerCase()).includes(type);

    const colorMatch =
      !include.color ||
      include.color.map((c) => c.toLowerCase()).includes(color);

    return typeMatch && colorMatch;
  });
};

const extractItemFeatures = (item, intent, strictMatches) => {
  const styleArray = item.attributes?.style || [];

  return {
    strictMatch: strictMatches.includes(item) ? 1 : 0,

    occasionMatch:
      intent.occasion === "interview" && styleArray.includes("Formal") ? 1 : 0,

    formalityMatch:
      intent.formality &&
      styleArray.includes(
        intent.formality.charAt(0).toUpperCase() + intent.formality.slice(1),
      )
        ? 1
        : 0,

    moodMatch:
      intent.mood &&
      styleArray.includes(
        intent.mood.charAt(0).toUpperCase() + intent.mood.slice(1),
      )
        ? 1
        : 0,

    weatherMatch:
      intent.weather === "cold" && item.attributes?.category === "Outerwear"
        ? 1
        : 0,

    lowWearCount: item.usage?.timesWorn < 3 ? 1 : 0,

    recentPenalty: item.usage?.lastWornAt ? 1 : 0,
  };
};

const calculateScore = (features) => {
  let score = 0;

  for (const key in features) {
    score += features[key] * (SCORING_WEIGHTS[key] || 0);
  }

  return score;
};

const generateCombinations = (tops, bottoms, layers, footwear) => {
  const combinations = [];

  tops.forEach((top) => {
    bottoms.forEach((bottom) => {
      // If footwear exists
      if (footwear.length > 0) {
        footwear.forEach((shoe) => {
          // If layers exist
          if (layers.length > 0) {
            layers.forEach((layer) => {
              combinations.push({
                top,
                bottom,
                layer,
                footwear: shoe,
              });
            });
          } else {
            combinations.push({
              top,
              bottom,
              layer: null,
              footwear: shoe,
            });
          }
        });
      } else {
        // No footwear available

        if (layers.length > 0) {
          layers.forEach((layer) => {
            combinations.push({
              top,
              bottom,
              layer,
              footwear: null,
            });
          });
        } else {
          combinations.push({
            top,
            bottom,
            layer: null,
            footwear: null,
          });
        }
      }
    });
  });

  return combinations;
};

const extractCombinationFeatures = (combo, intent) => {
  const topColor = combo.top.item.attributes.primaryColor;
  const bottomColor = combo.bottom.item.attributes.primaryColor;

  return {
    colorHarmony: topColor !== bottomColor ? 1 : 0,

    styleConsistency: combo.top.item.attributes.style.some((style) =>
      combo.bottom.item.attributes.style.includes(style),
    )
      ? 1
      : 0,

    formalityAlignment:
      intent.formality &&
      combo.top.item.attributes.style.includes(
        intent.formality.charAt(0).toUpperCase() + intent.formality.slice(1),
      ) &&
      combo.bottom.item.attributes.style.includes(
        intent.formality.charAt(0).toUpperCase() + intent.formality.slice(1),
      )
        ? 1
        : 0,
  };
};

const scoreCombinations = (combinations, intent) => {
  return combinations
    .map((combo) => {
      const comboFeatures = extractCombinationFeatures(combo, intent);
      const comboScore = calculateScore(comboFeatures);

      const totalScore =
        combo.top.score +
        combo.bottom.score +
        (combo.layer ? combo.layer.score : 0) +
        (combo.footwear ? combo.footwear.score : 0) +
        comboScore;

      return {
        combo,
        totalScore,
        comboFeatures
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore);
};

const buildMissingMessage = (missingPreferences) => {
  if (!missingPreferences || Object.keys(missingPreferences).length === 0) {
    return null;
  }

  const messages = [];

  if (missingPreferences.topType) {
    messages.push(
      `No ${missingPreferences.topType.join(", ")} found in tops`
    );
  }

  if (missingPreferences.topColor) {
    messages.push(
      `No ${missingPreferences.topColor.join(", ")} found in tops`
    );
  }

  if (missingPreferences.bottomType) {
    messages.push(
      `No ${missingPreferences.bottomType.join(", ")} found in bottoms`
    );
  }

  return `Some preferences were unavailable in your wardrobe. ${messages.join(
    ". "
  )}. Showing best alternatives.`;
};

exports.buildOutfit = async ({ userId, intent }) => {
  const wardrobe = await Clothing.find({ userId });

  const tops = applyExclusion(
    wardrobe.filter((i) => i.attributes?.category?.toLowerCase() === "top"),
    intent.preferences.top,
  );

  const bottoms = applyExclusion(
    wardrobe.filter((i) => i.attributes?.category?.toLowerCase() === "bottom"),
    intent.preferences.bottom,
  );

  const layers = applyExclusion(
    wardrobe.filter((i) => i.attributes?.category?.toLowerCase() === "outerwear"),
    intent.preferences.layer,
  );

  const footwear = applyExclusion(
    wardrobe.filter(
      (i) => i.attributes?.category?.toLowerCase() === "footwear",
    ),
    intent.preferences.footwear,
  );

  const strictTopMatches = applyStrictInclude(tops, intent.preferences.top);
  const strictBottomMatches = applyStrictInclude(
    bottoms,
    intent.preferences.bottom,
  );
  const strictLayerMatches = applyStrictInclude(
    layers,
    intent.preferences.layer,
  );
  const strictFootwearMatches = applyStrictInclude(
    footwear,
    intent.preferences.footwear,
  );

  const missingPreferences = {};

  if (
  intent.preferences.top.include.type &&
  strictTopMatches.length === 0
) {
  missingPreferences.topType = intent.preferences.top.include.type;
}

if (
  intent.preferences.top.include.color &&
  strictTopMatches.length === 0
) {
  missingPreferences.topColor = intent.preferences.top.include.color;
}

if (
  intent.preferences.bottom.include.type &&
  strictBottomMatches.length === 0
) {
  missingPreferences.bottomType = intent.preferences.bottom.include.type;
}

if (
  intent.preferences.bottom.include.color &&
  strictBottomMatches.length === 0
) {
  missingPreferences.bottomColor = intent.preferences.bottom.include.color;
}

if (
  intent.preferences.layer.include.type &&
  strictLayerMatches.length === 0
) {
  missingPreferences.layerType = intent.preferences.layer.include.type;
}

if (
  intent.preferences.layer.include.color &&
  strictLayerMatches.length === 0
) {
  missingPreferences.layerColor = intent.preferences.layer.include.color;
}

if (
  intent.preferences.footwear.include.type &&
  strictFootwearMatches.length === 0
) {
  missingPreferences.footwearType = intent.preferences.footwear.include.type;
}

if (
  intent.preferences.footwear.include.color &&
  strictFootwearMatches.length === 0
) {
  missingPreferences.footwearColor = intent.preferences.footwear.include.color;
}

  const scoreCategory = (items, strictMatches) => {
    const scored = items.map((item) => {
      const features = extractItemFeatures(item, intent, strictMatches);
      const score = calculateScore(features);

      return { item, score, features };
    });

    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, 3);
  };

  const topCandidates = scoreCategory(tops, strictTopMatches);
  const bottomCandidates = scoreCategory(bottoms, strictBottomMatches);
  const layerCandidates = scoreCategory(layers, strictLayerMatches);
  const footwearCandidates = scoreCategory(footwear, strictFootwearMatches);

  const combinations = generateCombinations(
    topCandidates,
    bottomCandidates,
    layerCandidates,
    footwearCandidates,
  );
  if (topCandidates.length === 0 || bottomCandidates.length === 0) {
    return {
      outfit: null,
      score: 0,
      message: "Not enough items to build an outfit.",
    };
  }

  const rankedCombinations = scoreCombinations(combinations, intent);

  const topOutfits = rankedCombinations.slice(0, 3);
const globalMessage = buildMissingMessage(missingPreferences);

return {
  message: globalMessage,
  outfits: topOutfits.map(entry => ({
    top: entry.combo.top.item,
    bottom: entry.combo.bottom.item,
    layer: entry.combo.layer?.item || null,
    footwear: entry.combo.footwear?.item || null,
    score: entry.totalScore
  }))
};
};
