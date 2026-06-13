// Fixed: was using ES module `import` in a CommonJS project — crashed on startup
const { generateFromGemini } = require("../services/gemini.service");

exports.testGemini = async (req, res) => {
  try {
    const { text } = req.body;

    const prompt = `
You are a fashion assistant.

Your task is to extract structured outfit intent from the user's message.

Return ONLY valid JSON. Do not include explanation, markdown, or text outside JSON.

Extract:
1) Global outfit context:
- occasion (party, date, interview, outing, home, office, etc.)
- mood (chill, romantic, energetic, relaxed, professional, etc.)
- weather (sunny, cold, rainy, hot, normal)
- formality (casual, semi-formal, formal)
- setting (indoor, outdoor, morning, afternoon, evening, night)

If not mentioned, return null.

2) Clothing preferences for each category: top, bottom, layer, footwear

For EACH category extract:
include:
  - type (array of possible types or null)
  - color (array of possible colors or null)
exclude:
  - type (array of avoided types or null)
  - color (array of avoided colors or null)

Rules:
- If user says "or", return multiple values in an array.
- If user says "except", "not", or "avoid", put those values inside exclude.
- If user does not mention a field, return null.
- Always use arrays when values exist.
- Do not guess missing values.

User message:
"${text}"
`;

    const response = await generateFromGemini(prompt);
    const cleaned = response.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    res.status(200).json({
      success: true,
      intent: parsed,
    });

  } catch (error) {
    console.error("AI Controller Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
