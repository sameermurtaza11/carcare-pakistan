// Fuel Efficiency Calculation Utilities for CarCare Pakistan

/**
 * Calculate fuel efficiency between two fuel logs
 * @param {Object} currentLog - Current fuel log entry
 * @param {Object} previousLog - Previous fuel log entry
 * @returns {Object} Efficiency data
 */
export function calculateEfficiency(currentLog, previousLog) {
  if (!currentLog || !previousLog) {
    return null;
  }

  const distance = currentLog.odometer - previousLog.odometer;
  const fuel = currentLog.liters;

  if (distance <= 0 || fuel <= 0) {
    return null;
  }

  const efficiency = distance / fuel; // km/L
  const costPerKm = currentLog.totalCost / distance;

  return {
    efficiency: efficiency,
    distance: distance,
    fuel: fuel,
    costPerKm: costPerKm,
    totalCost: currentLog.totalCost,
    pricePerLiter: currentLog.pricePerLiter
  };
}

/**
 * Get expected fuel efficiency for Pakistani car models
 * @param {string} make - Car make (Toyota, Honda, Suzuki)
 * @param {string} model - Car model
 * @param {string} engine - Engine size
 * @param {string} fuelType - Fuel type
 * @returns {Object} Expected efficiency data
 */
export function getExpectedEfficiency(make, model, engine, fuelType = 'Petrol') {
  // Expected efficiency data for Pakistani cars (km/L)
  const efficiencyData = {
    Toyota: {
      Yaris: { 
        '1298cc': { Petrol: 14.5, city: 12.0, highway: 17.0 },
        '1500cc': { Petrol: 13.8, city: 11.5, highway: 16.0 }
      },
      Corolla: { 
        '1598cc': { Petrol: 13.2, city: 11.0, highway: 15.5 },
        '1798cc': { Petrol: 12.8, city: 10.5, highway: 15.0 }
      },
      'Corolla Cross': { 
        '1798cc': { Petrol: 12.5, city: 10.0, highway: 15.0 }
      },
      Hilux: { 
        '2400cc': { Petrol: 9.5, Diesel: 11.5, city: 8.0, highway: 11.0 }
      },
      Fortuner: { 
        '2700cc': { Petrol: 8.5, city: 7.0, highway: 10.0 }
      }
    },
    Honda: {
      City: { 
        '1199cc': { Petrol: 15.2, city: 12.5, highway: 18.0 },
        '1497cc': { Petrol: 14.0, city: 11.5, highway: 16.5 }
      },
      'HR-V': { 
        '1500cc': { Petrol: 13.5, Hybrid: 18.5, city: 11.0, highway: 16.0 }
      },
      'BR-V': { 
        '1500cc': { Petrol: 12.8, city: 10.5, highway: 15.0 }
      },
      Civic: { 
        '1500cc': { Petrol: 13.8, city: 11.5, highway: 16.0 }
      }
    },
    Suzuki: {
      Alto: { 
        '658cc': { Petrol: 18.0, CNG: 22.0, city: 15.0, highway: 21.0 }
      },
      Cultus: { 
        '998cc': { Petrol: 16.5, CNG: 20.0, city: 14.0, highway: 19.0 }
      },
      WagonR: { 
        '998cc': { Petrol: 15.8, CNG: 19.5, city: 13.5, highway: 18.0 }
      },
      Swift: { 
        '1197cc': { Petrol: 14.5, city: 12.0, highway: 17.0 }
      },
      Vitara: { 
        '1586cc': { Petrol: 12.0, city: 10.0, highway: 14.0 }
      }
    }
  };

  const makeData = efficiencyData[make];
  if (!makeData) return null;

  const modelData = makeData[model];
  if (!modelData) return null;

  const engineData = modelData[engine];
  if (!engineData) return null;

  const expectedEfficiency = engineData[fuelType];
  if (!expectedEfficiency) return null;

  return {
    combined: expectedEfficiency,
    city: engineData.city || expectedEfficiency * 0.8,
    highway: engineData.highway || expectedEfficiency * 1.2,
    fuelType: fuelType
  };
}

/**
 * Analyze fuel efficiency performance
 * @param {number} actualEfficiency - Actual efficiency (km/L)
 * @param {number} expectedEfficiency - Expected efficiency (km/L)
 * @returns {Object} Performance analysis
 */
export function analyzeEfficiencyPerformance(actualEfficiency, expectedEfficiency) {
  if (!actualEfficiency || !expectedEfficiency) {
    return { status: 'unknown', message: 'Insufficient data' };
  }

  const difference = actualEfficiency - expectedEfficiency;
  const percentageDifference = (difference / expectedEfficiency) * 100;

  let status, message, color, icon;

  if (percentageDifference >= 10) {
    status = 'excellent';
    message = `Excellent! ${percentageDifference.toFixed(1)}% above expected`;
    color = 'green';
    icon = '🌟';
  } else if (percentageDifference >= 0) {
    status = 'good';
    message = `Good performance, meeting expectations`;
    color = 'green';
    icon = '✅';
  } else if (percentageDifference >= -10) {
    status = 'average';
    message = `Average performance, ${Math.abs(percentageDifference).toFixed(1)}% below expected`;
    color = 'yellow';
    icon = '⚠️';
  } else if (percentageDifference >= -20) {
    status = 'poor';
    message = `Poor efficiency, ${Math.abs(percentageDifference).toFixed(1)}% below expected`;
    color = 'orange';
    icon = '📉';
  } else {
    status = 'very_poor';
    message = `Very poor efficiency, ${Math.abs(percentageDifference).toFixed(1)}% below expected`;
    color = 'red';
    icon = '🚨';
  }

  return {
    status,
    message,
    color,
    icon,
    difference,
    percentageDifference,
    actualEfficiency,
    expectedEfficiency
  };
}

/**
 * Calculate fuel cost predictions
 * @param {Array} fuelLogs - Array of fuel log entries
 * @param {number} monthlyKm - Expected monthly kilometers
 * @returns {Object} Cost predictions
 */
export function calculateFuelCostPredictions(fuelLogs, monthlyKm = 1500) {
  if (!fuelLogs || fuelLogs.length < 2) {
    return null;
  }

  // Calculate recent average efficiency and price
  const recentLogs = fuelLogs.slice(0, 5); // Last 5 fill-ups
  let totalDistance = 0;
  let totalFuel = 0;
  let totalCost = 0;
  let validEntries = 0;

  for (let i = 1; i < recentLogs.length; i++) {
    const current = recentLogs[i - 1];
    const previous = recentLogs[i];
    
    const distance = current.odometer - previous.odometer;
    if (distance > 0) {
      totalDistance += distance;
      totalFuel += current.liters;
      totalCost += current.totalCost;
      validEntries++;
    }
  }

  if (validEntries === 0) return null;

  const averageEfficiency = totalDistance / totalFuel;
  const averagePricePerLiter = totalCost / totalFuel;

  // Calculate predictions
  const monthlyFuelNeeded = monthlyKm / averageEfficiency;
  const monthlyCost = monthlyFuelNeeded * averagePricePerLiter;
  const yearlyCost = monthlyCost * 12;

  // Calculate cost per kilometer
  const costPerKm = averagePricePerLiter / averageEfficiency;

  return {
    averageEfficiency: averageEfficiency,
    averagePricePerLiter: averagePricePerLiter,
    monthlyFuelNeeded: monthlyFuelNeeded,
    monthlyCost: monthlyCost,
    yearlyCost: yearlyCost,
    costPerKm: costPerKm,
    basedOnEntries: validEntries
  };
}

/**
 * Generate fuel efficiency tips based on performance
 * @param {Object} performanceAnalysis - Performance analysis result
 * @param {string} fuelType - Fuel type
 * @returns {Array} Array of tips
 */
export function getFuelEfficiencyTips(performanceAnalysis, fuelType = 'Petrol') {
  const tips = [];

  if (performanceAnalysis.status === 'poor' || performanceAnalysis.status === 'very_poor') {
    tips.push(
      "🔧 Check tire pressure regularly - under-inflated tires reduce efficiency",
      "🛠️ Service your engine - dirty air filter and old oil reduce performance",
      "🚗 Drive smoothly - avoid rapid acceleration and hard braking",
      "❄️ Use AC wisely - at low speeds, use windows; at high speeds, use AC",
      "⚖️ Remove excess weight - every 50kg reduces efficiency by 1-2%"
    );

    if (fuelType === 'Petrol') {
      tips.push("⛽ Use recommended octane rating - higher isn't always better");
    }

    if (fuelType === 'CNG') {
      tips.push(
        "🔧 Check CNG system regularly - leaks reduce efficiency",
        "🌡️ CNG efficiency drops in cold weather - normal behavior"
      );
    }
  } else if (performanceAnalysis.status === 'average') {
    tips.push(
      "🚗 Maintain steady speeds - use cruise control on highways",
      "🛣️ Plan your routes - avoid traffic and short trips",
      "🔧 Regular maintenance - follow service schedule"
    );
  } else {
    tips.push(
      "🌟 Great job! Your driving is efficient",
      "📊 Keep tracking to maintain performance",
      "🔄 Share your tips with other drivers"
    );
  }

  return tips;
}

/**
 * Calculate fuel station price comparison
 * @param {Array} fuelLogs - Array of fuel log entries
 * @returns {Object} Price comparison by station
 */
export function analyzeFuelStationPrices(fuelLogs) {
  if (!fuelLogs || fuelLogs.length === 0) {
    return null;
  }

  const stationData = {};
  const recentLogs = fuelLogs.filter(log => {
    const logDate = new Date(log.date);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return logDate >= thirtyDaysAgo && log.fuelStation;
  });

  recentLogs.forEach(log => {
    const station = log.fuelStation;
    if (!stationData[station]) {
      stationData[station] = {
        name: station,
        prices: [],
        totalCost: 0,
        totalLiters: 0,
        visits: 0
      };
    }

    stationData[station].prices.push(log.pricePerLiter);
    stationData[station].totalCost += log.totalCost;
    stationData[station].totalLiters += log.liters;
    stationData[station].visits++;
  });

  // Calculate averages and find best/worst
  const stations = Object.values(stationData).map(station => {
    const averagePrice = station.prices.reduce((sum, price) => sum + price, 0) / station.prices.length;
    const averagePriceWeighted = station.totalCost / station.totalLiters;
    
    return {
      ...station,
      averagePrice: averagePrice,
      averagePriceWeighted: averagePriceWeighted,
      minPrice: Math.min(...station.prices),
      maxPrice: Math.max(...station.prices)
    };
  });

  stations.sort((a, b) => a.averagePriceWeighted - b.averagePriceWeighted);

  return {
    stations: stations,
    cheapest: stations[0],
    mostExpensive: stations[stations.length - 1],
    totalStations: stations.length
  };
}

export default {
  calculateEfficiency,
  getExpectedEfficiency,
  analyzeEfficiencyPerformance,
  calculateFuelCostPredictions,
  getFuelEfficiencyTips,
  analyzeFuelStationPrices
};

