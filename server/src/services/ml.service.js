const axios = require("axios");
const FormData = require("form-data");

/**
 * Calls FastAPI ML service to predict clothing type
 * @param {Buffer} imageBuffer
 * @returns {Promise<{ type: string, confidence: number }>}
 */
async function predictClothingType(imageBuffer) {
  const formData = new FormData();
  formData.append("file", imageBuffer, {
    filename: "image.jpg",
    contentType: "image/jpeg/webp",
  });

  const response = await axios.post(
    "http://localhost:8000/predict-type",
    formData,
    {
      headers: formData.getHeaders(),
      timeout: 15000, // ML inference safety
    }
  );

  return response.data;
}

module.exports = { predictClothingType };
