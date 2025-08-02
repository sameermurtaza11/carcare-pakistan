// Expense Calculation Utilities for CarCare Pakistan

/**
 * Expense categories for Pakistani car owners
 */
export const EXPENSE_CATEGORIES = {
  FUEL: {
    id: 'fuel',
    name: 'Fuel',
    icon: '⛽',
    color: 'blue',
    subcategories: ['Petrol', 'Diesel', 'CNG', 'Hybrid']
  },
  MAINTENANCE: {
    id: 'maintenance',
    name: 'Maintenance & Service',
    icon: '🔧',
    color: 'green',
    subcategories: ['Engine Service', 'Brake Service', 'AC Service', 'Transmission', 'Electrical', 'Tires', 'Other']
  },
  INSURANCE: {
    id: 'insurance',
    name: 'Insurance',
    icon: '🛡️',
    color: 'purple',
    subcategories: ['Comprehensive', 'Third Party', 'Renewal', 'Claims']
  },
  REGISTRATION: {
    id: 'registration',
    name: 'Registration & Legal',
    icon: '📋',
    color: 'orange',
    subcategories: ['Registration Renewal', 'Transfer', 'Fitness Certificate', 'Route Permit', 'Legal Fees']
  },
  PARKING: {
    id: 'parking',
    name: 'Parking & Tolls',
    icon: '🅿️',
    color: 'gray',
    subcategories: ['Parking Fees', 'Toll Tax', 'Motorway Toll', 'City Parking']
  },
  ACCESSORIES: {
    id: 'accessories',
    name: 'Accessories & Upgrades',
    icon: '🎵',
    color: 'indigo',
    subcategories: ['Audio System', 'Security', 'Interior', 'Exterior', 'Performance']
  },
  CLEANING: {
    id: 'cleaning',
    name: 'Cleaning & Detailing',
    icon: '🧽',
    color: 'cyan',
    subcategories: ['Car Wash', 'Detailing', 'Interior Cleaning', 'Wax & Polish']
  },
  REPAIRS: {
    id: 'repairs',
    name: 'Repairs & Parts',
    icon: '🔨',
    color: 'red',
    subcategories: ['Body Work', 'Engine Repair', 'Electrical Repair', 'Accident Repair', 'Parts Replacement']
  },
  FINES: {
    id: 'fines',
    name: 'Fines & Penalties',
    icon: '🚫',
    color: 'red',
    subcategories: ['Traffic Violation', 'Parking Fine', 'Over Speed', 'Other Penalties']
  },
  OTHER: {
    id: 'other',
    name: 'Other Expenses',
    icon: '💰',
    color: 'gray',
    subcategories: ['Miscellaneous', 'Emergency', 'Unexpected']
  }
};

/**
 * Calculate total expenses by category
 * @param {Array} expenses - Array of expense records
 * @param {string} timeframe - 'week', 'month', 'year', 'all'
 * @returns {Object} Expense breakdown by category
 */
export function calculateExpensesByCategory(expenses, timeframe = 'month') {
  const filteredExpenses = filterExpensesByTimeframe(expenses, timeframe);
  const categoryTotals = {};
  
  // Initialize categories
  Object.keys(EXPENSE_CATEGORIES).forEach(key => {
    categoryTotals[key] = {
      ...EXPENSE_CATEGORIES[key],
      total: 0,
      count: 0,
      percentage: 0,
      subcategoryBreakdown: {}
    };
  });

  // Calculate totals
  let grandTotal = 0;
  filteredExpenses.forEach(expense => {
    const category = expense.category || 'other';
    const subcategory = expense.subcategory || 'miscellaneous';
    
    if (categoryTotals[category]) {
      categoryTotals[category].total += expense.amount;
      categoryTotals[category].count += 1;
      
      if (!categoryTotals[category].subcategoryBreakdown[subcategory]) {
        categoryTotals[category].subcategoryBreakdown[subcategory] = {
          total: 0,
          count: 0
        };
      }
      categoryTotals[category].subcategoryBreakdown[subcategory].total += expense.amount;
      categoryTotals[category].subcategoryBreakdown[subcategory].count += 1;
    }
    
    grandTotal += expense.amount;
  });

  // Calculate percentages
  Object.keys(categoryTotals).forEach(key => {
    if (grandTotal > 0) {
      categoryTotals[key].percentage = (categoryTotals[key].total / grandTotal) * 100;
    }
  });

  return {
    categories: categoryTotals,
    grandTotal,
    totalExpenses: filteredExpenses.length,
    timeframe
  };
}

/**
 * Filter expenses by timeframe
 * @param {Array} expenses - Array of expense records
 * @param {string} timeframe - 'week', 'month', 'year', 'all'
 * @returns {Array} Filtered expenses
 */
export function filterExpensesByTimeframe(expenses, timeframe) {
  if (timeframe === 'all') return expenses;

  const now = new Date();
  const startDate = new Date();

  switch (timeframe) {
    case 'week':
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      return expenses;
  }

  return expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= startDate;
  });
}

/**
 * Calculate monthly expense trends
 * @param {Array} expenses - Array of expense records
 * @param {number} months - Number of months to analyze
 * @returns {Array} Monthly trend data
 */
export function calculateMonthlyTrends(expenses, months = 12) {
  const monthlyData = {};
  const now = new Date();

  // Initialize months
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthlyData[key] = {
      month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      total: 0,
      count: 0,
      categories: {}
    };
  }

  // Aggregate expenses by month
  expenses.forEach(expense => {
    const expenseDate = new Date(expense.date);
    const key = `${expenseDate.getFullYear()}-${String(expenseDate.getMonth() + 1).padStart(2, '0')}`;
    
    if (monthlyData[key]) {
      monthlyData[key].total += expense.amount;
      monthlyData[key].count += 1;
      
      const category = expense.category || 'other';
      if (!monthlyData[key].categories[category]) {
        monthlyData[key].categories[category] = 0;
      }
      monthlyData[key].categories[category] += expense.amount;
    }
  });

  return Object.values(monthlyData);
}

/**
 * Calculate cost per kilometer
 * @param {Array} expenses - Array of expense records
 * @param {Array} fuelLogs - Array of fuel log records
 * @param {string} timeframe - 'week', 'month', 'year', 'all'
 * @returns {Object} Cost per kilometer analysis
 */
export function calculateCostPerKilometer(expenses, fuelLogs, timeframe = 'month') {
  const filteredExpenses = filterExpensesByTimeframe(expenses, timeframe);
  const filteredFuelLogs = filterExpensesByTimeframe(fuelLogs, timeframe);

  // Calculate total distance from fuel logs
  let totalDistance = 0;
  for (let i = 1; i < filteredFuelLogs.length; i++) {
    const distance = filteredFuelLogs[i - 1].odometer - filteredFuelLogs[i].odometer;
    if (distance > 0) {
      totalDistance += distance;
    }
  }

  // Calculate total expenses
  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate cost per km
  const costPerKm = totalDistance > 0 ? totalExpenses / totalDistance : 0;

  // Break down by category
  const categoryBreakdown = {};
  Object.keys(EXPENSE_CATEGORIES).forEach(key => {
    const categoryExpenses = filteredExpenses
      .filter(expense => expense.category === key)
      .reduce((sum, expense) => sum + expense.amount, 0);
    
    categoryBreakdown[key] = {
      total: categoryExpenses,
      costPerKm: totalDistance > 0 ? categoryExpenses / totalDistance : 0
    };
  });

  return {
    totalDistance,
    totalExpenses,
    costPerKm,
    categoryBreakdown,
    timeframe
  };
}

/**
 * Generate expense insights and recommendations
 * @param {Array} expenses - Array of expense records
 * @param {Array} fuelLogs - Array of fuel log records
 * @returns {Object} Insights and recommendations
 */
export function generateExpenseInsights(expenses, fuelLogs) {
  const insights = [];
  const recommendations = [];

  // Analyze expense patterns
  const monthlyTrends = calculateMonthlyTrends(expenses, 6);
  const categoryBreakdown = calculateExpensesByCategory(expenses, 'month');
  const costPerKm = calculateCostPerKilometer(expenses, fuelLogs, 'month');

  // Check for high fuel costs
  const fuelPercentage = categoryBreakdown.categories.fuel?.percentage || 0;
  if (fuelPercentage > 60) {
    insights.push({
      type: 'warning',
      title: 'High Fuel Costs',
      message: `Fuel accounts for ${fuelPercentage.toFixed(1)}% of your expenses. Consider fuel efficiency improvements.`,
      icon: '⛽'
    });
    recommendations.push({
      category: 'fuel',
      title: 'Improve Fuel Efficiency',
      actions: [
        'Check tire pressure regularly',
        'Service your engine',
        'Drive more smoothly',
        'Plan efficient routes'
      ]
    });
  }

  // Check for high maintenance costs
  const maintenancePercentage = categoryBreakdown.categories.maintenance?.percentage || 0;
  if (maintenancePercentage > 25) {
    insights.push({
      type: 'info',
      title: 'High Maintenance Costs',
      message: `Maintenance is ${maintenancePercentage.toFixed(1)}% of expenses. Regular maintenance prevents costly repairs.`,
      icon: '🔧'
    });
  }

  // Check for increasing trends
  if (monthlyTrends.length >= 3) {
    const recent = monthlyTrends.slice(-3);
    const isIncreasing = recent[2].total > recent[1].total && recent[1].total > recent[0].total;
    
    if (isIncreasing) {
      const increase = ((recent[2].total - recent[0].total) / recent[0].total) * 100;
      insights.push({
        type: 'warning',
        title: 'Increasing Expenses',
        message: `Your expenses have increased by ${increase.toFixed(1)}% over the last 3 months.`,
        icon: '📈'
      });
    }
  }

  // Cost per km insights
  if (costPerKm.costPerKm > 15) { // PKR per km
    insights.push({
      type: 'info',
      title: 'High Cost Per Kilometer',
      message: `You're spending PKR ${costPerKm.costPerKm.toFixed(2)} per kilometer. Consider cost optimization.`,
      icon: '💰'
    });
    recommendations.push({
      category: 'general',
      title: 'Reduce Cost Per Kilometer',
      actions: [
        'Combine multiple trips',
        'Use public transport for short distances',
        'Regular maintenance to prevent breakdowns',
        'Compare fuel station prices'
      ]
    });
  }

  // Budget recommendations
  const monthlyAverage = monthlyTrends.reduce((sum, month) => sum + month.total, 0) / monthlyTrends.length;
  recommendations.push({
    category: 'budget',
    title: 'Monthly Budget Planning',
    actions: [
      `Set aside PKR ${Math.ceil(monthlyAverage * 1.1).toLocaleString()} monthly for car expenses`,
      'Track expenses weekly to stay on budget',
      'Build an emergency fund for unexpected repairs',
      'Compare prices before major purchases'
    ]
  });

  return {
    insights,
    recommendations,
    summary: {
      monthlyAverage,
      costPerKm: costPerKm.costPerKm,
      topCategory: Object.keys(categoryBreakdown.categories)
        .reduce((a, b) => categoryBreakdown.categories[a].total > categoryBreakdown.categories[b].total ? a : b),
      totalExpenses: categoryBreakdown.grandTotal
    }
  };
}

/**
 * Format currency for Pakistani market
 * @param {number} amount - Amount in PKR
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Parse receipt text using simple pattern matching
 * @param {string} text - OCR text from receipt
 * @returns {Object} Parsed receipt data
 */
export function parseReceiptText(text) {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  let amount = null;
  let vendor = null;
  let date = null;
  let category = 'other';

  // Look for amount patterns
  const amountPatterns = [
    /(?:total|amount|rs\.?|pkr)\s*:?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
    /(\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:rs\.?|pkr)/i,
    /(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/
  ];

  for (const pattern of amountPatterns) {
    for (const line of lines) {
      const match = line.match(pattern);
      if (match) {
        amount = parseFloat(match[1].replace(/,/g, ''));
        break;
      }
    }
    if (amount) break;
  }

  // Look for vendor/shop name (usually first few lines)
  const vendorCandidates = lines.slice(0, 3);
  vendor = vendorCandidates.find(line => 
    line.length > 3 && 
    line.length < 50 && 
    !/\d{4}/.test(line) && // Avoid dates
    !/total|amount|rs|pkr/i.test(line) // Avoid amount lines
  ) || 'Unknown Vendor';

  // Look for date patterns
  const datePatterns = [
    /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/,
    /(\d{1,2}\s+\w+\s+\d{2,4})/
  ];

  for (const pattern of datePatterns) {
    for (const line of lines) {
      const match = line.match(pattern);
      if (match) {
        date = match[1];
        break;
      }
    }
    if (date) break;
  }

  // Guess category based on keywords
  const textLower = text.toLowerCase();
  if (textLower.includes('petrol') || textLower.includes('diesel') || textLower.includes('fuel')) {
    category = 'fuel';
  } else if (textLower.includes('service') || textLower.includes('repair') || textLower.includes('workshop')) {
    category = 'maintenance';
  } else if (textLower.includes('parking') || textLower.includes('toll')) {
    category = 'parking';
  } else if (textLower.includes('wash') || textLower.includes('clean')) {
    category = 'cleaning';
  }

  return {
    amount,
    vendor,
    date,
    category,
    confidence: amount ? 0.8 : 0.3,
    rawText: text
  };
}

export default {
  EXPENSE_CATEGORIES,
  calculateExpensesByCategory,
  filterExpensesByTimeframe,
  calculateMonthlyTrends,
  calculateCostPerKilometer,
  generateExpenseInsights,
  formatCurrency,
  parseReceiptText
};

