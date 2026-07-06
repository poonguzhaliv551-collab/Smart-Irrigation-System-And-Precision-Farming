// Precision Farming AI & Rule-based engines

// 1. Crop Recommendation Database
const CROP_PROFILES = [
  { name: 'Rice', n: [60, 100], p: [35, 60], k: [35, 60], ph: [5.0, 6.5], temp: [20, 35], hum: [60, 90], rain: [1500, 3000] },
  { name: 'Wheat', n: [50, 90], p: [25, 50], k: [25, 50], ph: [6.0, 7.5], temp: [10, 25], hum: [40, 70], rain: [500, 1000] },
  { name: 'Corn (Maize)', n: [80, 120], p: [40, 70], k: [40, 70], ph: [5.5, 7.0], temp: [18, 30], hum: [50, 80], rain: [600, 1200] },
  { name: 'Cotton', n: [70, 110], p: [30, 50], k: [30, 60], ph: [5.8, 8.0], temp: [22, 38], hum: [40, 60], rain: [700, 1300] },
  { name: 'Potato', n: [90, 130], p: [50, 80], k: [80, 120], ph: [4.8, 6.0], temp: [15, 22], hum: [55, 75], rain: [500, 800] },
  { name: 'Sugarcane', n: [100, 150], p: [50, 80], k: [60, 100], ph: [6.0, 7.5], temp: [25, 42], hum: [65, 85], rain: [1200, 2000] }
];

exports.recommendCrop = (req, res) => {
  const { n, p, k, ph, temp, hum, rain } = req.body;

  if ([n, p, k, ph, temp, hum, rain].some(val => val === undefined || val === null)) {
    return res.status(400).json({ message: 'Please provide N, P, K, pH, Temperature, Humidity, and Rainfall values.' });
  }

  // Calculate recommendation match percentages
  const recommendations = CROP_PROFILES.map(crop => {
    let score = 0;
    let factors = 7;

    const inRange = (val, range) => val >= range[0] && val <= range[1];
    const distance = (val, range) => {
      if (inRange(val, range)) return 1.0;
      const mid = (range[0] + range[1]) / 2;
      const span = range[1] - range[0] || 1;
      const diff = Math.abs(val - mid);
      return Math.max(0, 1 - (diff / (span * 1.5))); // smooth gradient drop
    };

    score += distance(n, crop.n);
    score += distance(p, crop.p);
    score += distance(k, crop.k);
    score += distance(ph, crop.ph);
    score += distance(temp, crop.temp);
    score += distance(hum, crop.hum);
    score += distance(rain, crop.rain);

    const matchPercentage = Math.round((score / factors) * 100);

    return {
      crop: crop.name,
      matchPercentage,
      details: {
        nutrients: `N:${crop.n.join('-')}, P:${crop.p.join('-')}, K:${crop.k.join('-')}`,
        ph: `${crop.ph.join('-')}`,
        climate: `Temp: ${crop.temp.join('-')}°C, Hum: ${crop.hum.join('-')}%`
      }
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);

  res.json({ recommendations });
};

// 2. Weather Monitoring Simulation
exports.getWeatherForecast = (req, res) => {
  // Generate beautiful simulated forecast data
  const now = new Date();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const forecast = Array.from({ length: 4 }).map((_, idx) => {
    const forecastDate = new Date(now);
    forecastDate.setDate(now.getDate() + idx);
    
    // Simulate some simple weather conditions
    let condition = 'Sunny';
    let temp = 28 + Math.sin(idx) * 3;
    let humidity = 60 + Math.cos(idx) * 10;
    let rainProb = Math.max(0, Math.min(100, Math.round((40 + Math.sin(idx * 2) * 50))));

    if (rainProb > 75) {
      condition = 'Heavy Rain';
    } else if (rainProb > 45) {
      condition = 'Cloudy / Showers';
    } else if (rainProb > 20) {
      condition = 'Partly Cloudy';
    }

    return {
      day: idx === 0 ? 'Today' : days[forecastDate.getDay()],
      date: forecastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      condition,
      temp: parseFloat(temp.toFixed(1)),
      humidity: parseFloat(humidity.toFixed(0)),
      rainProbability: rainProb
    };
  });

  res.json({ forecast });
};

// 3. Fertilizer Suggestions Engine
exports.getFertilizerSuggestion = (req, res) => {
  const { crop, n, p, k } = req.body;

  if (!crop || n === undefined || p === undefined || k === undefined) {
    return res.status(400).json({ message: 'Crop type and soil N-P-K levels are required.' });
  }

  const profile = CROP_PROFILES.find(c => c.name.toLowerCase() === crop.toLowerCase()) || 
                  { n: [80, 110], p: [40, 60], k: [40, 60] }; // default

  const nMid = (profile.n[0] + profile.n[1]) / 2;
  const pMid = (profile.p[0] + profile.p[1]) / 2;
  const kMid = (profile.k[0] + profile.k[1]) / 2;

  const nDiff = nMid - n;
  const pDiff = pMid - p;
  const kDiff = kMid - k;

  let advice = [];
  let status = 'Optimal';

  if (nDiff > 15) {
    advice.push('Add nitrogen-rich fertilizer (e.g., Urea, Ammonium Nitrate) to boost vegetative growth.');
    status = 'Deficient';
  } else if (nDiff < -25) {
    advice.push('Nitrogen level is high. Reduce nitrogen fertilizer application to prevent leaf burn.');
    status = 'Excessive';
  }

  if (pDiff > 10) {
    advice.push('Apply phosphorus fertilizer (e.g., Superphosphate, DAP) to enhance root development and flowering.');
    status = 'Deficient';
  }

  if (kDiff > 10) {
    advice.push('Apply potash (e.g., Muriate of Potash, Potassium Sulfate) to improve crop disease resistance and water retention.');
    status = 'Deficient';
  }

  if (advice.length === 0) {
    advice.push('Soil N-P-K concentrations match recommended limits. Maintain current organic mulching.');
  }

  res.json({
    crop,
    soilStatus: status,
    targetLevels: { N: nMid, P: pMid, K: kMid },
    currentLevels: { N: n, P: p, K: k },
    suggestions: advice
  });
};

// 4. Yield Prediction Engine
exports.predictYield = (req, res) => {
  const { crop, area, avgMoisture, temperature } = req.body;

  if (!crop || !area || avgMoisture === undefined || temperature === undefined) {
    return res.status(400).json({ message: 'Crop, area (acres), average moisture, and temperature are required.' });
  }

  // Base yields in tons per acre
  const BASE_YIELDS = {
    rice: 2.5,
    wheat: 1.8,
    corn: 4.2,
    cotton: 1.1,
    potato: 12.0,
    sugarcane: 30.0
  };

  const base = BASE_YIELDS[crop.toLowerCase()] || 2.0;
  
  // Yield multipliers based on optimal conditions
  let moistureMultiplier = 1.0;
  if (avgMoisture < 30) moistureMultiplier = 0.6; // Underwatered
  else if (avgMoisture < 45) moistureMultiplier = 0.9;
  else if (avgMoisture > 80) moistureMultiplier = 0.7; // Overwatered

  let tempMultiplier = 1.0;
  if (temperature < 15 || temperature > 40) tempMultiplier = 0.7; // Stressed temperature

  const predictedTonsPerAcre = base * moistureMultiplier * tempMultiplier;
  const totalPredictedYield = parseFloat((predictedTonsPerAcre * area).toFixed(2));

  res.json({
    crop,
    area,
    baseYieldPerAcre: base,
    predictedYieldPerAcre: parseFloat(predictedTonsPerAcre.toFixed(2)),
    totalYield: totalPredictedYield,
    unit: 'Tons',
    factors: {
      moistureFactor: moistureMultiplier,
      temperatureFactor: tempMultiplier
    }
  });
};

// 5. Water Requirement Prediction Engine
exports.predictWaterRequirement = (req, res) => {
  const { crop, growthStage, temp, moisture } = req.body;

  if (!crop || !growthStage || temp === undefined || moisture === undefined) {
    return res.status(400).json({ message: 'Crop, growth stage, temperature, and current moisture are required.' });
  }

  // Liters per acre per day base
  const BASE_WATER = {
    rice: 12000,
    wheat: 5000,
    corn: 8000,
    cotton: 7000,
    potato: 6500,
    sugarcane: 15000
  };

  let base = BASE_WATER[crop.toLowerCase()] || 7000;

  // Growth stage multipliers
  let stageMultiplier = 1.0;
  switch (growthStage.toLowerCase()) {
    case 'germination':
      stageMultiplier = 0.7;
      break;
    case 'vegetative':
      stageMultiplier = 1.1;
      break;
    case 'flowering':
      stageMultiplier = 1.4; // peak water demand
      break;
    case 'ripening':
      stageMultiplier = 0.8;
      break;
  }

  // Temperature multiplier (higher temp = more evaporation)
  let tempMultiplier = 1.0;
  if (temp > 35) tempMultiplier = 1.3;
  else if (temp > 30) tempMultiplier = 1.15;
  else if (temp < 20) tempMultiplier = 0.85;

  // Current moisture multiplier (already wet soil = requires less water)
  let moistureMultiplier = 1.0;
  if (moisture > 70) moistureMultiplier = 0.2;
  else if (moisture > 50) moistureMultiplier = 0.6;
  else if (moisture < 30) moistureMultiplier = 1.3;

  const dailyRequirement = Math.round(base * stageMultiplier * tempMultiplier * moistureMultiplier);

  res.json({
    crop,
    growthStage,
    baseRequirementLiters: base,
    predictedDailyLitersPerAcre: dailyRequirement,
    suggestions: dailyRequirement > 10000 
      ? 'High watering requirement. Ensure irrigation pumps are set to auto-mode.' 
      : 'Moderate or low watering requirement. Keep moisture monitoring active.'
  });
};
