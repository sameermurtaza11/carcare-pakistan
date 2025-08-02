// DataService - Handles data operations for CarCare Pakistan
class DataService {
  constructor() {
    this.vehicles = [];
    this.fuelLogs = [];
    this.serviceRecords = [];
    this.expenses = [];
    this.carDatabase = null;
  }

  // Initialize the service
  async init() {
    try {
      await this.loadCarDatabase();
      await this.loadUserData();
      return true;
    } catch (error) {
      console.error('Failed to initialize DataService:', error);
      return false;
    }
  }

  // Load car database
  async loadCarDatabase() {
    try {
      const response = await fetch('/pakistani-cars-database.json');
      if (response.ok) {
        this.carDatabase = await response.json();
        console.log('Car database loaded successfully');
        return true;
      }
    } catch (error) {
      console.error('Failed to load car database:', error);
    }
    
    // Fallback minimal database
    this.carDatabase = {
      makes: [
        { name: 'Toyota', models: ['Corolla', 'Camry', 'Prius'] },
        { name: 'Honda', models: ['Civic', 'City', 'Accord'] },
        { name: 'Suzuki', models: ['Mehran', 'Cultus', 'Swift'] }
      ]
    };
    return true;
  }

  // Load user data from localStorage
  async loadUserData() {
    try {
      const vehicles = localStorage.getItem('carcare-vehicles');
      const fuelLogs = localStorage.getItem('carcare-fuel-logs');
      const serviceRecords = localStorage.getItem('carcare-service-records');
      const expenses = localStorage.getItem('carcare-expenses');

      this.vehicles = vehicles ? JSON.parse(vehicles) : [];
      this.fuelLogs = fuelLogs ? JSON.parse(fuelLogs) : [];
      this.serviceRecords = serviceRecords ? JSON.parse(serviceRecords) : [];
      this.expenses = expenses ? JSON.parse(expenses) : [];

      return true;
    } catch (error) {
      console.error('Failed to load user data:', error);
      return false;
    }
  }

  // Save user data to localStorage
  saveUserData() {
    try {
      localStorage.setItem('carcare-vehicles', JSON.stringify(this.vehicles));
      localStorage.setItem('carcare-fuel-logs', JSON.stringify(this.fuelLogs));
      localStorage.setItem('carcare-service-records', JSON.stringify(this.serviceRecords));
      localStorage.setItem('carcare-expenses', JSON.stringify(this.expenses));
      return true;
    } catch (error) {
      console.error('Failed to save user data:', error);
      return false;
    }
  }

  // Vehicle methods
  getVehicles() {
    return this.vehicles;
  }

  addVehicle(vehicle) {
    const newVehicle = {
      id: Date.now().toString(),
      ...vehicle,
      createdAt: new Date().toISOString()
    };
    this.vehicles.push(newVehicle);
    this.saveUserData();
    return newVehicle;
  }

  // Fuel log methods
  getFuelLogs(vehicleId = null) {
    if (vehicleId) {
      return this.fuelLogs.filter(log => log.vehicleId === vehicleId);
    }
    return this.fuelLogs;
  }

  addFuelLog(fuelLog) {
    const newLog = {
      id: Date.now().toString(),
      ...fuelLog,
      createdAt: new Date().toISOString()
    };
    this.fuelLogs.push(newLog);
    this.saveUserData();
    return newLog;
  }

  // Service record methods
  getServiceRecords(vehicleId = null) {
    if (vehicleId) {
      return this.serviceRecords.filter(record => record.vehicleId === vehicleId);
    }
    return this.serviceRecords;
  }

  addServiceRecord(serviceRecord) {
    const newRecord = {
      id: Date.now().toString(),
      ...serviceRecord,
      createdAt: new Date().toISOString()
    };
    this.serviceRecords.push(newRecord);
    this.saveUserData();
    return newRecord;
  }

  // Car database methods
  getCarMakes() {
    return this.carDatabase?.makes || [];
  }

  getCarModels(make) {
    const makeData = this.carDatabase?.makes?.find(m => m.name === make);
    return makeData?.models || [];
  }
}

// Create and export singleton instance
const dataService = new DataService();
export default dataService;