const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Retrieves all available Gemini API keys from environment variables.
 * It checks for GEMINI_API_KEY, GEMINI_API_KEY_1, GEMINI_API_KEY_2, and GEMINI_API_KEY_3.
 */
const getAvailableKeys = () => {
  const keys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
  ].filter(Boolean); // Filter out undefined or empty strings

  // Ensure unique keys just in case one is duplicated in the env
  return [...new Set(keys)];
};

/**
 * Wrapper to execute a Gemini model call with automatic fallback across multiple keys and models.
 */
const executeWithFallback = async (generateFn) => {
  const keys = getAvailableKeys();
  if (keys.length === 0) {
    throw new Error("No Gemini API keys found in environment variables.");
  }

  const modelsToTry = ["gemini-3-flash-preview", "gemini-2.5-flash"];
  let lastError;

  for (let i = 0; i < keys.length; i++) {
    const genAI = new GoogleGenerativeAI(keys[i]);
    
    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        return await generateFn(model, keys[i]);
      } catch (err) {
        console.warn(`[Gemini API] Request failed with key index ${i} on model ${modelName}. Error: ${err.message}.`);
        lastError = err;
      }
    }

    if (i < keys.length - 1) {
      console.log(`[Gemini API] Models failed on current key. Retrying with the next available key... (${i + 1}/${keys.length})`);
    }
  }
  
  // If all keys and models fail, throw the last error
  console.error("[Gemini API] All available API keys and fallback models failed.");
  throw lastError;
};

exports.executeWithFallback = executeWithFallback;

/**
 * Generate text response from Gemini
 */
exports.generateFromGemini = async (prompt) => {
  return await executeWithFallback(async (model) => {
    const result = await model.generateContent(prompt);
    return result.response.text();
  });
};

/**
 * Analyze a clothing image and return structured attributes.
 * Surfaces real errors instead of silently falling back.
 */
exports.analyzeFashionImage = async (imageBuffer, mimeType) => {
  const prompt = `You are a fashion AI. Analyze this clothing image and return ONLY a JSON object with NO markdown, NO explanation, NO extra text.

Return exactly this JSON format:
{
  "type": "Shirt" or "Tshirt" or "Polo" or "Sweater" or "Hoodie" or "Jeans" or "Trousers" or "Shorts" or "Skirt" or "Blazer" or "Jacket" or "DenimJacket" or "Coat" or "Dress" or "Sneakers" or "Boots" or "Sandals",
  "category": "Top" or "Bottom" or "Outerwear" or "Footwear",
  "primaryColor": "one basic color word like black, white, blue, red, green, grey, brown, beige, navy, yellow, pink, purple, orange",
  "confidence": 0.0 to 1.0
}

Rules:
- type and category MUST match (e.g. Shirt → Top, Jeans → Bottom, Jacket → Outerwear, Sneakers → Footwear)
- Choose the single most accurate type from the list above
- If unsure, pick the closest match — do NOT return null
- Return ONLY the JSON, nothing else`;

  const imageParts = [
    {
      inlineData: {
        data: imageBuffer.toString("base64"),
        mimeType: mimeType || "image/jpeg",
      },
    },
  ];

  try {
    return await executeWithFallback(async (model) => {
      const result = await model.generateContent([prompt, ...imageParts]);
      const responseText = result.response.text();
      console.log("RAW Gemini Response:", responseText); // CRITICAL: See exactly what API returns

      let textResult = responseText.trim();

      // Strip markdown code fences if Gemini wraps in them
      textResult = textResult.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

      // Extract JSON object if there's surrounding text
      const jsonMatch = textResult.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("Gemini failed to return JSON. Raw text:", textResult);
        throw new Error(`AI returned non-JSON response. Please try with a clearer photo.`);
      }

      const parsed = JSON.parse(jsonMatch[0]);
      
      // Simple validation
      if (!parsed.type || !parsed.category) {
         throw new Error("AI response was incomplete (missing type or category).");
      }

      return parsed;
    });
  } catch (err) {
    console.error("Gemini analyzeFashionImage Error:", err.message);
    throw err;
  }
};

/**
 * Generate a natural language outfit description for display.
 */
exports.generateOutfitDescription = async (outfit, mood, occasion, weather) => {
  const parts = [];
  if (outfit.top) parts.push(`${outfit.top.attributes?.primaryColor} ${outfit.top.attributes?.type}`);
  if (outfit.bottom) parts.push(`${outfit.bottom.attributes?.primaryColor} ${outfit.bottom.attributes?.type}`);
  if (outfit.outerwear) parts.push(`${outfit.outerwear.attributes?.primaryColor} ${outfit.outerwear.attributes?.type}`);
  if (outfit.footwear) parts.push(`${outfit.footwear.attributes?.primaryColor} ${outfit.footwear.attributes?.type}`);

  const prompt = `You are a fashion stylist. Write a ONE sentence (max 20 words) style description for this outfit combination: ${parts.join(", ")}.
Context: Mood=${mood}, Occasion=${occasion}, Weather=${weather}.
Be specific about the vibe. No markdown, no quotes. Just the sentence.`;

  try {
    return await executeWithFallback(async (model) => {
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    });
  } catch {
    return `${mood} look perfect for a ${occasion} setting.`;
  }
};

/**
 * Generate wardrobe gap insights from a summary of wardrobe items.
 */
exports.generateWardrobeGaps = async (wardrobeSummary, mostWornTypes) => {
  const prompt = `You are a personal fashion stylist AI. Based on this wardrobe inventory, identify the 3 most important missing item combinations that would complete the wardrobe. Be specific (e.g. "navy chinos pair with 4 tops in your wardrobe but you have none").

Wardrobe: ${JSON.stringify(wardrobeSummary)}
Most worn types: ${mostWornTypes.join(", ")}

Return a JSON array of exactly 3 insight strings. No markdown, no extra text. Example:
["insight 1", "insight 2", "insight 3"]`;

  try {
    return await executeWithFallback(async (model) => {
      const result = await model.generateContent(prompt);
      let text = result.response.text().trim().replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
      const arr = JSON.parse(text);
      return Array.isArray(arr) ? arr : [];
    });
  } catch {
    return [
      "Consider adding versatile neutral bottoms to pair with your tops.",
      "A lightweight jacket would extend your wardrobe into cooler weather.",
      "Formal shoes would complement your existing collection for office wear."
    ];
  }
};

/**
 * Generate AI-powered packing recommendations using weather + wardrobe context.
 */
exports.generatePackingRecommendations = async (destination, days, activities, weatherData, wardrobeItems) => {
  const wardrobeSummary = JSON.stringify(wardrobeItems.map(i => ({
    id: i._id,
    name: `${i.attributes?.primaryColor} ${i.attributes?.type}`,
    category: i.attributes?.category
  })));

  const weatherDesc = weatherData
    ? `Temperature: ${weatherData.temp}°C, Condition: ${weatherData.condition}, Weather: ${weatherData.description}`
    : "Weather unknown";

  const prompt = `You are a professional travel fashion stylist. Create a packing list for a ${days}-day trip to ${destination}.

${weatherDesc}
Activities: ${activities.join(", ")}

User's available wardrobe: ${wardrobeSummary || "[]"}

Return ONLY a valid JSON array. Each element is one OUTFIT COMBINATION for a specific time/day. No markdown, no extra text.

Format:
[
  {
    "day": 1,
    "timeOfDay": "Morning",
    "outfit": {
      "top": { "id": "...", "name": "Blue cotton t-shirt" },
      "bottom": { "id": "...", "name": "Beige chinos" },
      "shoes": { "id": "...", "name": "White sneakers" },
      "outerwear": null
    },
    "vibe": "Casual comfort for sightseeing",
    "accessories": ["Sunglasses", "Cap"]
  }
]

Rules:
- Create combinations for morning and evening for each day (total ${days * 2} objects)
- Match to the actual weather (${weatherData?.condition || "moderate"})
- ALWAYS prefer items from their wardrobe. Use their EXACT 'id' and 'name'.
- If they don't have a needed item, suggest one with 'id': null.
- Add outerwear only if cold/rainy
- accessories are optional suggestions to BUY if they don't have them
- Keep it realistic and wearable`;

  return await executeWithFallback(async (model) => {
    const result = await model.generateContent(prompt);
    let text = result.response.text().trim().replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Gemini returned invalid packing list format");

    const recommendations = JSON.parse(jsonMatch[0]);
    
    // Inject imageUrls into recommendations
    const itemMap = new Map(wardrobeItems.map(i => [i._id.toString(), i.imageUrl]));
    
    recommendations.forEach(rec => {
      if (rec.outfit) {
        Object.values(rec.outfit).forEach(item => {
          if (item && item.id && itemMap.has(item.id)) {
            item.imageUrl = itemMap.get(item.id);
          }
        });
      }
    });

    return recommendations;
  });
};
