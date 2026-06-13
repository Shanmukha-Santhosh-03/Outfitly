const axios = require("axios");

exports.getWeatherSummary = async (location, durationDays) => {
  try {
    const API_KEY = process.env.OPENWEATHER_KEY;
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${location}&appid=${API_KEY}&units=metric`;
    
    const response = await axios.get(url);
    const forecastList = response.data.list;

    // Use up to durationDays (8 items per day in 3-hour forecast intervals)
    const itemsNeeded = Math.min(forecastList.length, durationDays * 8);
    const tripForecasts = forecastList.slice(0, itemsNeeded);

    const dataToProcess = tripForecasts.length > 0 ? tripForecasts : forecastList.slice(0, 8);

    // Calculate averages
    const avgTemp = dataToProcess.reduce((sum, item) => sum + item.main.temp, 0) / dataToProcess.length;
    const conditions = dataToProcess.map(item => item.weather[0].main);
    
    // Find the most frequent weather condition
    const mostFrequentCondition = conditions.sort((a,b) =>
          conditions.filter(v => v===a).length - conditions.filter(v => v===b).length
    ).pop();

    return {
      temp: Math.round(avgTemp),
      condition: mostFrequentCondition,
      description: `around ${Math.round(avgTemp)}°C with ${mostFrequentCondition} skies`
    };
  } catch (error) {
    console.error("Weather API Error:", error.message);
    return { temp: 25, condition: "Clear", description: "mild and clear" }; // Safe fallback
  }
};
