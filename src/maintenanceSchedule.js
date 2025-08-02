// Maintenance Schedule Utilities for Pakistani Cars

/**
 * Get maintenance schedule for Pakistani car models
 * Based on manufacturer recommendations and Pakistani driving conditions
 */
export function getMaintenanceSchedule(make, model, fuelType = 'Petrol') {
  // Base maintenance schedule for Pakistani conditions
  const baseSchedule = {
    // Engine Oil & Filter (Most Critical)
    engineOil: {
      name: 'Engine Oil Change',
      category: 'Engine',
      intervalKm: 5000, // Pakistani conditions require more frequent changes
      intervalMonths: 6,
      priority: 'critical',
      cost: { min: 3000, max: 8000 }, // PKR
      description: 'Change engine oil and oil filter',
      pakistaniTips: 'Use 20W-50 grade oil for hot Pakistani climate'
    },
    
    // Air Filter
    airFilter: {
      name: 'Air Filter Replacement',
      category: 'Engine',
      intervalKm: 10000, // More frequent due to dust
      intervalMonths: 12,
      priority: 'high',
      cost: { min: 800, max: 2500 },
      description: 'Replace air filter element',
      pakistaniTips: 'Check monthly during dusty season (March-June)'
    },
    
    // Spark Plugs
    sparkPlugs: {
      name: 'Spark Plugs Replacement',
      category: 'Engine',
      intervalKm: 20000,
      intervalMonths: 24,
      priority: 'medium',
      cost: { min: 2000, max: 6000 },
      description: 'Replace spark plugs',
      pakistaniTips: 'Use NGK or Denso plugs for better performance'
    },
    
    // Brake Service
    brakeService: {
      name: 'Brake System Service',
      category: 'Safety',
      intervalKm: 15000,
      intervalMonths: 12,
      priority: 'critical',
      cost: { min: 4000, max: 12000 },
      description: 'Check brake pads, discs, and brake fluid',
      pakistaniTips: 'More frequent checks needed due to traffic conditions'
    },
    
    // Transmission Service
    transmission: {
      name: 'Transmission Service',
      category: 'Drivetrain',
      intervalKm: 40000,
      intervalMonths: 36,
      priority: 'high',
      cost: { min: 8000, max: 25000 },
      description: 'Change transmission oil/fluid',
      pakistaniTips: 'CVT transmissions need special fluid - use genuine parts'
    },
    
    // Coolant Service
    coolant: {
      name: 'Coolant System Service',
      category: 'Engine',
      intervalKm: 30000,
      intervalMonths: 24,
      priority: 'high',
      cost: { min: 3000, max: 8000 },
      description: 'Flush and replace coolant',
      pakistaniTips: 'Critical in Pakistani heat - check level monthly'
    },
    
    // Tire Rotation
    tireRotation: {
      name: 'Tire Rotation & Alignment',
      category: 'Tires',
      intervalKm: 8000,
      intervalMonths: 6,
      priority: 'medium',
      cost: { min: 1500, max: 4000 },
      description: 'Rotate tires and check alignment',
      pakistaniTips: 'Poor road conditions require frequent checks'
    },
    
    // Battery Service
    battery: {
      name: 'Battery Service',
      category: 'Electrical',
      intervalKm: null, // Time-based only
      intervalMonths: 6,
      priority: 'medium',
      cost: { min: 500, max: 2000 },
      description: 'Clean terminals and check battery health',
      pakistaniTips: 'Heat reduces battery life - check water level regularly'
    },
    
    // AC Service
    acService: {
      name: 'AC System Service',
      category: 'Comfort',
      intervalKm: 15000,
      intervalMonths: 12,
      priority: 'high',
      cost: { min: 3000, max: 10000 },
      description: 'Clean AC filter, check gas level',
      pakistaniTips: 'Essential for Pakistani climate - service before summer'
    }
  };

  // Adjust schedule based on fuel type
  if (fuelType === 'CNG') {
    baseSchedule.cngService = {
      name: 'CNG System Service',
      category: 'Fuel System',
      intervalKm: 10000,
      intervalMonths: 6,
      priority: 'high',
      cost: { min: 2000, max: 6000 },
      description: 'Check CNG cylinders, pipes, and fittings',
      pakistaniTips: 'Mandatory safety check every 6 months'
    };
    
    // CNG cars need more frequent valve adjustments
    baseSchedule.valveAdjustment = {
      name: 'Valve Adjustment',
      category: 'Engine',
      intervalKm: 15000,
      intervalMonths: 12,
      priority: 'high',
      cost: { min: 3000, max: 8000 },
      description: 'Adjust engine valves',
      pakistaniTips: 'CNG causes valve seat recession - regular adjustment needed'
    };
  }

  // Make-specific adjustments
  if (make === 'Toyota') {
    // Toyota cars are generally reliable, standard intervals
    baseSchedule.engineOil.intervalKm = 5000;
  } else if (make === 'Honda') {
    // Honda CVT transmissions need special care
    if (model === 'City' || model === 'HR-V') {
      baseSchedule.transmission.intervalKm = 30000;
      baseSchedule.transmission.pakistaniTips += ' - Honda CVT fluid only';
    }
  } else if (make === 'Suzuki') {
    // Suzuki cars need more frequent maintenance
    baseSchedule.engineOil.intervalKm = 4000;
    baseSchedule.airFilter.intervalKm = 8000;
  }

  return baseSchedule;
}

/**
 * Calculate next maintenance due dates based on current vehicle data
 */
export function calculateMaintenanceDue(vehicle, maintenanceHistory = [], currentDate = new Date()) {
  const schedule = getMaintenanceSchedule(vehicle.make, vehicle.model, vehicle.fuelType);
  const dueMaintenance = [];
  
  Object.keys(schedule).forEach(serviceKey => {
    const service = schedule[serviceKey];
    const lastService = getLastServiceDate(serviceKey, maintenanceHistory);
    
    // Calculate due date based on time
    let dueDateByTime = null;
    if (service.intervalMonths) {
      const baseDate = lastService ? new Date(lastService.date) : new Date(vehicle.purchaseDate || vehicle.createdAt);
      dueDateByTime = new Date(baseDate);
      dueDateByTime.setMonth(dueDateByTime.getMonth() + service.intervalMonths);
    }
    
    // Calculate due date based on mileage
    let dueDateByMileage = null;
    let kmRemaining = null;
    if (service.intervalKm) {
      const lastServiceKm = lastService ? lastService.odometer : 0;
      const nextServiceKm = lastServiceKm + service.intervalKm;
      kmRemaining = nextServiceKm - vehicle.currentMileage;
      
      // Estimate date based on average monthly driving
      if (kmRemaining > 0) {
        const avgMonthlyKm = 1500; // Average Pakistani driving
        const monthsToService = kmRemaining / avgMonthlyKm;
        dueDateByMileage = new Date();
        dueDateByMileage.setMonth(dueDateByMileage.getMonth() + monthsToService);
      }
    }
    
    // Determine which comes first
    let dueDate = null;
    let dueType = null;
    
    if (dueDateByTime && dueDateByMileage) {
      if (dueDateByTime < dueDateByMileage) {
        dueDate = dueDateByTime;
        dueType = 'time';
      } else {
        dueDate = dueDateByMileage;
        dueType = 'mileage';
      }
    } else if (dueDateByTime) {
      dueDate = dueDateByTime;
      dueType = 'time';
    } else if (dueDateByMileage) {
      dueDate = dueDateByMileage;
      dueType = 'mileage';
    }
    
    if (dueDate) {
      const daysUntilDue = Math.ceil((dueDate - currentDate) / (1000 * 60 * 60 * 24));
      const isOverdue = daysUntilDue < 0;
      const isDueSoon = daysUntilDue <= 30 && daysUntilDue >= 0;
      
      dueMaintenance.push({
        serviceKey,
        service,
        dueDate,
        dueType,
        daysUntilDue,
        kmRemaining,
        isOverdue,
        isDueSoon,
        lastService,
        urgency: getUrgency(service.priority, daysUntilDue, kmRemaining)
      });
    }
  });
  
  // Sort by urgency and due date
  return dueMaintenance.sort((a, b) => {
    if (a.isOverdue && !b.isOverdue) return -1;
    if (!a.isOverdue && b.isOverdue) return 1;
    if (a.isDueSoon && !b.isDueSoon) return -1;
    if (!a.isDueSoon && b.isDueSoon) return 1;
    return a.daysUntilDue - b.daysUntilDue;
  });
}

/**
 * Get the last service date for a specific service type
 */
function getLastServiceDate(serviceKey, maintenanceHistory) {
  const serviceHistory = maintenanceHistory
    .filter(record => record.serviceType === serviceKey || record.description.toLowerCase().includes(serviceKey.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  
  return serviceHistory.length > 0 ? serviceHistory[0] : null;
}

/**
 * Calculate urgency level for maintenance items
 */
function getUrgency(priority, daysUntilDue, kmRemaining) {
  if (daysUntilDue < 0) return 'overdue';
  
  if (priority === 'critical') {
    if (daysUntilDue <= 7 || (kmRemaining && kmRemaining <= 500)) return 'urgent';
    if (daysUntilDue <= 14 || (kmRemaining && kmRemaining <= 1000)) return 'high';
  } else if (priority === 'high') {
    if (daysUntilDue <= 14 || (kmRemaining && kmRemaining <= 1000)) return 'high';
    if (daysUntilDue <= 30 || (kmRemaining && kmRemaining <= 2000)) return 'medium';
  }
  
  if (daysUntilDue <= 30) return 'medium';
  return 'low';
}

/**
 * Generate maintenance notifications
 */
export function generateMaintenanceNotifications(dueMaintenance) {
  const notifications = [];
  
  dueMaintenance.forEach(item => {
    if (item.isOverdue) {
      notifications.push({
        type: 'overdue',
        title: `${item.service.name} Overdue`,
        message: `Your ${item.service.name} is ${Math.abs(item.daysUntilDue)} days overdue. Please schedule service immediately.`,
        priority: 'critical',
        serviceKey: item.serviceKey,
        daysOverdue: Math.abs(item.daysUntilDue)
      });
    } else if (item.isDueSoon) {
      notifications.push({
        type: 'due_soon',
        title: `${item.service.name} Due Soon`,
        message: `Your ${item.service.name} is due in ${item.daysUntilDue} days. Schedule service to avoid issues.`,
        priority: item.service.priority,
        serviceKey: item.serviceKey,
        daysUntilDue: item.daysUntilDue
      });
    }
  });
  
  return notifications;
}

/**
 * Get maintenance cost estimates for Pakistani market
 */
export function getMaintenanceCostEstimate(serviceKey, make, model, location = 'Karachi') {
  const schedule = getMaintenanceSchedule(make, model);
  const service = schedule[serviceKey];
  
  if (!service) return null;
  
  // Location-based cost adjustments
  const locationMultiplier = {
    'Karachi': 1.0,
    'Lahore': 0.9,
    'Islamabad': 1.1,
    'Rawalpindi': 0.95,
    'Faisalabad': 0.85,
    'Multan': 0.8,
    'Peshawar': 0.9,
    'Quetta': 0.85
  };
  
  const multiplier = locationMultiplier[location] || 1.0;
  
  return {
    min: Math.round(service.cost.min * multiplier),
    max: Math.round(service.cost.max * multiplier),
    average: Math.round(((service.cost.min + service.cost.max) / 2) * multiplier),
    currency: 'PKR'
  };
}

/**
 * Get seasonal maintenance recommendations for Pakistan
 */
export function getSeasonalMaintenance(month) {
  const seasonalTips = {
    // Summer preparation (March-May)
    3: ['AC service', 'Coolant check', 'Battery water level', 'Tire pressure'],
    4: ['AC gas check', 'Engine oil grade check', 'Radiator cleaning'],
    5: ['Pre-summer AC service', 'Coolant system flush', 'Battery replacement if old'],
    
    // Monsoon preparation (June-September)
    6: ['Brake system check', 'Tire tread depth', 'Wiper blade replacement'],
    7: ['Electrical system check', 'Brake fluid replacement', 'Tire condition'],
    8: ['Brake pad inspection', 'Suspension check', 'Light system check'],
    9: ['Post-monsoon inspection', 'Undercarriage cleaning', 'Brake system service'],
    
    // Winter preparation (October-February)
    10: ['Engine oil change', 'Battery check', 'Heater system check'],
    11: ['Fog light check', 'Tire pressure adjustment', 'Engine tune-up'],
    12: ['Winter service', 'Battery maintenance', 'Fuel system cleaning'],
    1: ['New year service', 'Complete vehicle inspection', 'Oil change'],
    2: ['Pre-summer preparation', 'AC system check', 'Coolant level check']
  };
  
  return seasonalTips[month] || [];
}

export default {
  getMaintenanceSchedule,
  calculateMaintenanceDue,
  generateMaintenanceNotifications,
  getMaintenanceCostEstimate,
  getSeasonalMaintenance
};

