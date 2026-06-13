const { executeWithFallback } = require("./gemini.service");

exports.analyzeEntireTrip = async (activities, weather, packingMode) => {
  const dayCount = activities.length;
  
  const prompt = `
    Return a strictly valid JSON object for this trip. 
    Activities: ${activities.join(", ")}
    Weather: ${weather}
    Packing Style: ${packingMode}
    Number of Days: ${dayCount}

    REQUIRED JSON FORMAT (NO OTHER TEXT):
    {
      "dailyVibes": [
        { 
          "day": 1, 
          "search_term": "string describing visual style", 
          "outerwearRequired": boolean, 
          "footwearType": "Sneakers" | "Formal Shoes" | "Sandals" | "Boots" 
        }
      ],
      "globalSearchTerm": "string summarizing trip vibe"
    }

    CRITICAL: You MUST return exactly ${dayCount} objects in the "dailyVibes" array, one for each activity provided.

    IMPORTANT RULES:
    1. Do NOT include trailing commas.
    2. Use ONLY the footwear types provided above.
    3. Return ONLY the JSON object.
  `;

  try {
    const result = await executeWithFallback(async (model) => {
      const response = await model.generateContent(prompt);
      return response;
    });

    let text = result.response.text().trim();

    // 1️⃣ Remove Markdown Code Blocks (```json ... ```)
    text = text.replace(/^```json/, "").replace(/```$/, "").trim();

    // 2️⃣ Remove Trailing Commas (The most common cause of Position 180 errors)
    // This regex looks for commas followed by a closing brace or bracket
    text = text.replace(/,(\s*[\]}])/g, "$1");

    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini JSON Parsing Failed. Raw Text:", error);
    
    // 3️⃣ Robust Fallback to prevent app crash in Postman
    return {
      dailyVibes: activities.map((act, i) => ({
        day: i + 1,
        search_term: `comfortable outfit for ${act}`,
        outerwearRequired: false,
        footwearType: "Sneakers"
      })),
      globalSearchTerm: "versatile travel clothing"
    };
  }
};
