// IndexedDB service for CarCare Pakistan PWA
class CarCareDB {
  constructor() {
    this.dbName = 'CarCareDB';
    this.version = 1;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        console.log('IndexedDB initialized successfully');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Car database store
        if (!db.objectStoreNames.contains('carDatabase')) {
          const carStore = db.createObjectStore('carDatabase', { keyPath: 'id' });
          carStore.createIndex('make', 'make', { unique: false });
          carStore.createIndex('model', 'model', { unique: false });
        }

        // User vehicles store
        if (!db.objectStoreNames.contains('userVehicles')) {
          const vehicleStore = db.createObjectStore('userVehicles', { keyPath: 'id', autoIncrement: true });
          vehicleStore.createIndex('make', 'make', { unique: false });
          vehicleStore.createIndex('model', 'model', { unique: false });
          vehicleStore.createIndex('year', 'year', { unique: false });
        }

        // Fuel logs store
        if (!db.objectStoreNames.contains('fuelLogs')) {
          const fuelStore = db.createObjectStore('fuelLogs', { keyPath: 'id', autoIncrement: true });
          fuelStore.createIndex('vehicleId', 'vehicleId', { unique: false });
          fuelStore.createIndex('date', 'date', { unique: false });
        }

        // Maintenance logs store
        if (!db.objectStoreNames.contains('maintenanceLogs')) {
          const maintenanceStore = db.createObjectStore('maintenanceLogs', { keyPath: 'id', autoIncrement: true });
          maintenanceStore.createIndex('vehicleId', 'vehicleId', { unique: false });
          maintenanceStore.createIndex('date', 'date', { unique: false });
          maintenanceStore.createIndex('type', 'type', { unique: false });
        }

        // Expense logs store
        if (!db.objectStoreNames.contains('expenseLogs')) {
          const expenseStore = db.createObjectStore('expenseLogs', { keyPath: 'id', autoIncrement: true });
          expenseStore.createIndex('vehicleId', 'vehicleId', { unique: false });
          expenseStore.createIndex('date', 'date', { unique: false });
          expenseStore.createIndex('category', 'category', { unique: false });
        }

        // Reminders store
        if (!db.objectStoreNames.contains('reminders')) {
          const reminderStore = db.createObjectStore('reminders', { keyPath: 'id', autoIncrement: true });
          reminderStore.createIndex('vehicleId', 'vehicleId', { unique: false });
          reminderStore.createIndex('dueDate', 'dueDate', { unique: false });
          reminderStore.createIndex('type', 'type', { unique: false });
        }

        // Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  // Car Database Methods
  async loadCarDatabase(carData) {
    const transaction = this.db.transaction(['carDatabase'], 'readwrite');
    const store = transaction.objectStore('carDatabase');
    
    try {
      await store.clear();
      await store.put({ id: 'carData', ...carData });
      console.log('Car database loaded successfully');
      return true;
    } catch (error) {
      console.error('Error loading car database:', error);
      return false;
    }
  }

  async getCarDatabase() {
    const transaction = this.db.transaction(['carDatabase'], 'readonly');
    const store = transaction.objectStore('carDatabase');
    
    return new Promise((resolve, reject) => {
      const request = store.get('carData');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Vehicle Methods
  async addVehicle(vehicle) {
    const transaction = this.db.transaction(['userVehicles'], 'readwrite');
    const store = transaction.objectStore('userVehicles');
    
    const vehicleData = {
      ...vehicle,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.add(vehicleData);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getVehicles() {
    const transaction = this.db.transaction(['userVehicles'], 'readonly');
    const store = transaction.objectStore('userVehicles');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async updateVehicle(id, updates) {
    const transaction = this.db.transaction(['userVehicles'], 'readwrite');
    const store = transaction.objectStore('userVehicles');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        const vehicle = getRequest.result;
        if (vehicle) {
          const updatedVehicle = {
            ...vehicle,
            ...updates,
            updatedAt: new Date().toISOString()
          };
          const putRequest = store.put(updatedVehicle);
          putRequest.onsuccess = () => resolve(putRequest.result);
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error('Vehicle not found'));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async deleteVehicle(id) {
    const transaction = this.db.transaction(['userVehicles'], 'readwrite');
    const store = transaction.objectStore('userVehicles');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  // Fuel Log Methods
  async addFuelLog(fuelLog) {
    const transaction = this.db.transaction(['fuelLogs'], 'readwrite');
    const store = transaction.objectStore('fuelLogs');
    
    const logData = {
      ...fuelLog,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.add(logData);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getFuelLogs(vehicleId = null) {
    const transaction = this.db.transaction(['fuelLogs'], 'readonly');
    const store = transaction.objectStore('fuelLogs');
    
    if (vehicleId) {
      const index = store.index('vehicleId');
      return new Promise((resolve, reject) => {
        const request = index.getAll(vehicleId);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } else {
      return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
  }

  // Maintenance Log Methods
  async addMaintenanceLog(maintenanceLog) {
    const transaction = this.db.transaction(['maintenanceLogs'], 'readwrite');
    const store = transaction.objectStore('maintenanceLogs');
    
    const logData = {
      ...maintenanceLog,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.add(logData);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getMaintenanceLogs(vehicleId = null) {
    const transaction = this.db.transaction(['maintenanceLogs'], 'readonly');
    const store = transaction.objectStore('maintenanceLogs');
    
    if (vehicleId) {
      const index = store.index('vehicleId');
      return new Promise((resolve, reject) => {
        const request = index.getAll(vehicleId);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } else {
      return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
  }

  // Expense Log Methods
  async addExpenseLog(expenseLog) {
    const transaction = this.db.transaction(['expenseLogs'], 'readwrite');
    const store = transaction.objectStore('expenseLogs');
    
    const logData = {
      ...expenseLog,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.add(logData);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getExpenseLogs(vehicleId = null) {
    const transaction = this.db.transaction(['expenseLogs'], 'readonly');
    const store = transaction.objectStore('expenseLogs');
    
    if (vehicleId) {
      const index = store.index('vehicleId');
      return new Promise((resolve, reject) => {
        const request = index.getAll(vehicleId);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } else {
      return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
  }

  // Reminder Methods
  async addReminder(reminder) {
    const transaction = this.db.transaction(['reminders'], 'readwrite');
    const store = transaction.objectStore('reminders');
    
    const reminderData = {
      ...reminder,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.add(reminderData);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getReminders(vehicleId = null) {
    const transaction = this.db.transaction(['reminders'], 'readonly');
    const store = transaction.objectStore('reminders');
    
    if (vehicleId) {
      const index = store.index('vehicleId');
      return new Promise((resolve, reject) => {
        const request = index.getAll(vehicleId);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } else {
      return new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
  }

  // Settings Methods
  async setSetting(key, value) {
    const transaction = this.db.transaction(['settings'], 'readwrite');
    const store = transaction.objectStore('settings');
    
    return new Promise((resolve, reject) => {
      const request = store.put({ key, value });
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async getSetting(key) {
    const transaction = this.db.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result?.value || null);
      request.onerror = () => reject(request.error);
    });
  }

  // Utility Methods
  async clearAllData() {
    const storeNames = ['userVehicles', 'fuelLogs', 'maintenanceLogs', 'expenseLogs', 'reminders'];
    const transaction = this.db.transaction(storeNames, 'readwrite');
    
    const promises = storeNames.map(storeName => {
      const store = transaction.objectStore(storeName);
      return new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    });

    try {
      await Promise.all(promises);
      console.log('All user data cleared successfully');
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }

  async exportData() {
    const storeNames = ['userVehicles', 'fuelLogs', 'maintenanceLogs', 'expenseLogs', 'reminders', 'settings'];
    const data = {};

    for (const storeName of storeNames) {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      data[storeName] = await new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }

    return data;
  }
}

// Create and export singleton instance
const carCareDB = new CarCareDB();
export default carCareDB;

