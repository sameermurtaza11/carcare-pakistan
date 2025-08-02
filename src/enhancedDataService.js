// Enhanced Data Service with Firebase Integration for CarCare Pakistan
import carCareDB from './indexedDB.js';
import firebaseAuthService from './firebaseAuth.js';
import firebaseDatabaseService from './firebaseDatabase.js';
import firebaseStorageService from './firebaseStorage.js';

class EnhancedDataService {
  constructor() {
    this.isOnline = navigator.onLine;
    this.carDatabase = null;
    this.syncQueue = [];
    this.isFirebaseEnabled = true;
    this.isInitialized = false;
    
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('App is now online');
      this.syncOfflineData();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('App is now offline');
    });

    // Listen for auth state changes
    firebaseAuthService.addAuthStateListener((user) => {
      if (user) {
        console.log('User authenticated, syncing offline data');
        this.syncOfflineData();
      } else {
        console.log('User signed out');
      }
    });
  }

  async init() {
    try {
      // Initialize IndexedDB
      await carCareDB.init();
      
      // Load car database
      await this.loadCarDatabase();
      
      this.isInitialized = true;
      console.log('Enhanced DataService initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Enhanced DataService:', error);
      return false;
    }
  }

  // Check if user is authenticated and online
  isFirebaseAvailable() {
    return this.isFirebaseEnabled && 
           this.isOnline && 
           firebaseAuthService.isAuthenticated();
  }

  // Load car database
  async loadCarDatabase() {
    try {
      // Try to load from IndexedDB first
      const cachedData = await carCareDB.getCarDatabase();
      
      if (cachedData && cachedData.makes) {
        this.carDatabase = cachedData;
        console.log('Car database loaded from IndexedDB');
        return true;
      }

      // If not in cache, load from local JSON file
      const response = await fetch('/pakistani-cars-database.json');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      this.carDatabase = await response.json();
      
      // Cache in IndexedDB for future use
      await carCareDB.saveCarDatabase(this.carDatabase);
      
      console.log('Car database loaded from JSON and cached');
      return true;
    } catch (error) {
      console.error('Error loading car database:', error);
      // Fallback to minimal database
      this.carDatabase = {
        makes: {
          toyota: { 
            name: 'Toyota', 
            country: 'Japan', 
            manufacturer: 'Toyota Motor Corporation',
            models: {
              corolla: {
                name: 'Corolla',
                bodyType: 'Sedan',
                category: 'Compact',
                variants: [
                  { name: 'GLi 1.3L', engine: '1.3L', transmission: 'Manual', fuelType: 'Petrol', price: 4500000 }
                ]
              }
            }
          },
          honda: { 
            name: 'Honda', 
            country: 'Japan', 
            manufacturer: 'Honda Motor Co.',
            models: {
              city: {
                name: 'City',
                bodyType: 'Sedan',
                category: 'Compact',
                variants: [
                  { name: '1.2L i-VTEC', engine: '1.2L', transmission: 'CVT', fuelType: 'Petrol', price: 4200000 }
                ]
              }
            }
          },
          suzuki: { 
            name: 'Suzuki', 
            country: 'Japan', 
            manufacturer: 'Suzuki Motor Corporation',
            models: {
              cultus: {
                name: 'Cultus',
                bodyType: 'Hatchback',
                category: 'Compact',
                variants: [
                  { name: 'VXR 1.0L', engine: '1.0L', transmission: 'Manual', fuelType: 'Petrol', price: 2800000 }
                ]
              }
            }
          }
        }
      };
      return false;
    }
  }

  // Sync offline data to Firebase
  async syncOfflineData() {
    if (!this.isFirebaseAvailable()) {
      console.log('Firebase not available for sync');
      return;
    }

    try {
      console.log('Starting offline data sync...');
      
      // Get all offline data that needs syncing
      const [vehicles, fuelLogs, maintenanceLogs, expenseLogs] = await Promise.all([
        carCareDB.getVehicles(),
        carCareDB.getFuelLogs(),
        carCareDB.getMaintenanceLogs(),
        carCareDB.getExpenseLogs()
      ]);

      // Sync vehicles first
      const unsyncedVehicles = vehicles.filter(v => !v.synced);
      for (const vehicle of unsyncedVehicles) {
        try {
          const result = await firebaseDatabaseService.addVehicle(vehicle);
          if (result.success) {
            await carCareDB.updateVehicle(vehicle.id, { 
              ...vehicle, 
              synced: true, 
              firebaseId: result.id 
            });
            console.log(`Vehicle ${vehicle.id} synced to Firebase`);
          }
        } catch (error) {
          console.error(`Failed to sync vehicle ${vehicle.id}:`, error);
        }
      }

      // Sync fuel logs
      const unsyncedFuelLogs = fuelLogs.filter(f => !f.synced);
      for (const fuelLog of unsyncedFuelLogs) {
        try {
          const result = await firebaseDatabaseService.addFuelLog(fuelLog);
          if (result.success) {
            await carCareDB.updateFuelLog(fuelLog.id, { 
              ...fuelLog, 
              synced: true, 
              firebaseId: result.id 
            });
            console.log(`Fuel log ${fuelLog.id} synced to Firebase`);
          }
        } catch (error) {
          console.error(`Failed to sync fuel log ${fuelLog.id}:`, error);
        }
      }

      // Sync maintenance logs
      const unsyncedMaintenanceLogs = maintenanceLogs.filter(m => !m.synced);
      for (const maintenanceLog of unsyncedMaintenanceLogs) {
        try {
          const result = await firebaseDatabaseService.addMaintenanceLog(maintenanceLog);
          if (result.success) {
            await carCareDB.updateMaintenanceLog(maintenanceLog.id, { 
              ...maintenanceLog, 
              synced: true, 
              firebaseId: result.id 
            });
            console.log(`Maintenance log ${maintenanceLog.id} synced to Firebase`);
          }
        } catch (error) {
          console.error(`Failed to sync maintenance log ${maintenanceLog.id}:`, error);
        }
      }

      // Sync expense logs
      const unsyncedExpenseLogs = expenseLogs.filter(e => !e.synced);
      for (const expenseLog of unsyncedExpenseLogs) {
        try {
          const result = await firebaseDatabaseService.addExpenseLog(expenseLog);
          if (result.success) {
            await carCareDB.updateExpenseLog(expenseLog.id, { 
              ...expenseLog, 
              synced: true, 
              firebaseId: result.id 
            });
            console.log(`Expense log ${expenseLog.id} synced to Firebase`);
          }
        } catch (error) {
          console.error(`Failed to sync expense log ${expenseLog.id}:`, error);
        }
      }

      console.log('Offline data sync completed successfully');
    } catch (error) {
      console.error('Error syncing offline data:', error);
    }
  }

  // Car Database Methods
  getMakes() {
    if (!this.carDatabase?.makes) return [];
    return Object.keys(this.carDatabase.makes).map(key => ({
      id: key,
      name: this.carDatabase.makes[key].name,
      country: this.carDatabase.makes[key].country,
      manufacturer: this.carDatabase.makes[key].manufacturer
    }));
  }

  getModels(makeId) {
    if (!this.carDatabase?.makes?.[makeId]?.models) return [];
    const models = this.carDatabase.makes[makeId].models;
    return Object.keys(models).map(key => ({
      id: key,
      name: models[key].name,
      bodyType: models[key].bodyType,
      category: models[key].category,
      priceRange: models[key].priceRange
    }));
  }

  getVariants(makeId, modelId) {
    if (!this.carDatabase?.makes?.[makeId]?.models?.[modelId]?.variants) return [];
    return this.carDatabase.makes[makeId].models[modelId].variants.map((variant, index) => ({
      id: index,
      ...variant
    }));
  }

  getVehicleSpecs(makeId, modelId, variantId) {
    const variants = this.getVariants(makeId, modelId);
    return variants.find(v => v.id === parseInt(variantId)) || null;
  }

  getMaintenanceSchedule(makeId, modelId) {
    return this.carDatabase?.maintenanceSchedules?.general || {
      basic: { interval: 5000, unit: 'km', items: ['Engine Oil', 'Oil Filter'] },
      minor: { interval: 10000, unit: 'km', items: ['Air Filter', 'Cabin Filter'] },
      major: { interval: 25000, unit: 'km', items: ['Spark Plugs', 'Brake Service'] }
    };
  }

  // Vehicle Management Methods
  async addVehicle(vehicleData) {
    try {
      // Add to IndexedDB first (for offline support)
      const localId = await carCareDB.addVehicle({
        ...vehicleData,
        synced: false,
        createdAt: new Date().toISOString()
      });

      // Try to sync to Firebase if online
      if (this.isFirebaseAvailable()) {
        try {
          const result = await firebaseDatabaseService.addVehicle(vehicleData);
          if (result.success) {
            // Update local record with sync status
            await carCareDB.updateVehicle(localId, { 
              synced: true, 
              firebaseId: result.id 
            });
            console.log('Vehicle added and synced to Firebase');
            return result.id; // Return Firebase ID
          }
        } catch (error) {
          console.warn('Failed to sync vehicle to Firebase:', error);
        }
      }

      console.log('Vehicle added locally, will sync when online');
      return localId; // Return local ID if Firebase sync failed
    } catch (error) {
      console.error('Error adding vehicle:', error);
      throw error;
    }
  }

  async getVehicles() {
    try {
      // Try Firebase first if available
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.getVehicles();
        if (result.success) {
          // Update local cache
          for (const vehicle of result.data) {
            await carCareDB.addOrUpdateVehicle({
              ...vehicle,
              synced: true,
              firebaseId: vehicle.id
            });
          }
          return result.data;
        }
      }

      // Fallback to IndexedDB
      return await carCareDB.getVehicles();
    } catch (error) {
      console.error('Error getting vehicles:', error);
      // Fallback to IndexedDB on error
      return await carCareDB.getVehicles();
    }
  }

  async getVehicle(vehicleId) {
    try {
      // Try Firebase first if available
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.getVehicle(vehicleId);
        if (result.success) {
          return result.data;
        }
      }

      // Fallback to IndexedDB
      return await carCareDB.getVehicle(vehicleId);
    } catch (error) {
      console.error('Error getting vehicle:', error);
      return await carCareDB.getVehicle(vehicleId);
    }
  }

  // Fuel Log Methods
  async addFuelLog(fuelData) {
    try {
      // Add to IndexedDB first
      const localId = await carCareDB.addFuelLog({
        ...fuelData,
        synced: false,
        createdAt: new Date().toISOString()
      });

      // Try to sync to Firebase
      if (this.isFirebaseAvailable()) {
        try {
          const result = await firebaseDatabaseService.addFuelLog(fuelData);
          if (result.success) {
            await carCareDB.updateFuelLog(localId, { 
              synced: true, 
              firebaseId: result.id 
            });
            console.log('Fuel log added and synced to Firebase');
            return result.id;
          }
        } catch (error) {
          console.warn('Failed to sync fuel log to Firebase:', error);
        }
      }

      console.log('Fuel log added locally, will sync when online');
      return localId;
    } catch (error) {
      console.error('Error adding fuel log:', error);
      throw error;
    }
  }

  async getFuelLogs(vehicleId = null) {
    try {
      // Try Firebase first if available
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.getFuelLogs(vehicleId);
        if (result.success) {
          // Update local cache
          for (const fuelLog of result.data) {
            await carCareDB.addOrUpdateFuelLog({
              ...fuelLog,
              synced: true,
              firebaseId: fuelLog.id
            });
          }
          return result.data.sort((a, b) => new Date(b.date) - new Date(a.date));
        }
      }

      // Fallback to IndexedDB
      const logs = await carCareDB.getFuelLogs(vehicleId);
      return logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error('Error getting fuel logs:', error);
      const logs = await carCareDB.getFuelLogs(vehicleId);
      return logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
  }

  // Maintenance Log Methods
  async addMaintenanceLog(maintenanceData) {
    try {
      // Add to IndexedDB first
      const localId = await carCareDB.addMaintenanceLog({
        ...maintenanceData,
        synced: false,
        createdAt: new Date().toISOString()
      });

      // Try to sync to Firebase
      if (this.isFirebaseAvailable()) {
        try {
          const result = await firebaseDatabaseService.addMaintenanceLog(maintenanceData);
          if (result.success) {
            await carCareDB.updateMaintenanceLog(localId, { 
              synced: true, 
              firebaseId: result.id 
            });
            console.log('Maintenance log added and synced to Firebase');
            return result.id;
          }
        } catch (error) {
          console.warn('Failed to sync maintenance log to Firebase:', error);
        }
      }

      console.log('Maintenance log added locally, will sync when online');
      return localId;
    } catch (error) {
      console.error('Error adding maintenance log:', error);
      throw error;
    }
  }

  async getMaintenanceLogs(vehicleId = null) {
    try {
      // Try Firebase first if available
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.getMaintenanceLogs(vehicleId);
        if (result.success) {
          // Update local cache
          for (const maintenanceLog of result.data) {
            await carCareDB.addOrUpdateMaintenanceLog({
              ...maintenanceLog,
              synced: true,
              firebaseId: maintenanceLog.id
            });
          }
          return result.data.sort((a, b) => new Date(b.date) - new Date(a.date));
        }
      }

      // Fallback to IndexedDB
      const logs = await carCareDB.getMaintenanceLogs(vehicleId);
      return logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error('Error getting maintenance logs:', error);
      const logs = await carCareDB.getMaintenanceLogs(vehicleId);
      return logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
  }

  // Expense Log Methods
  async addExpenseLog(expenseData) {
    try {
      // Handle photo upload if present
      let photoUrl = null;
      if (expenseData.receiptPhoto && this.isFirebaseAvailable()) {
        try {
          const uploadResult = await firebaseStorageService.uploadReceiptPhoto(
            expenseData.receiptPhoto.file,
            `temp_${Date.now()}`,
            expenseData.vehicleId
          );
          if (uploadResult.success) {
            photoUrl = uploadResult.url;
            console.log('Receipt photo uploaded to Firebase Storage');
          }
        } catch (error) {
          console.warn('Failed to upload receipt photo:', error);
        }
      }

      const expenseDataWithPhoto = {
        ...expenseData,
        receiptPhotoUrl: photoUrl,
        receiptPhoto: undefined // Remove file object
      };

      // Add to IndexedDB first
      const localId = await carCareDB.addExpenseLog({
        ...expenseDataWithPhoto,
        synced: false,
        createdAt: new Date().toISOString()
      });

      // Try to sync to Firebase
      if (this.isFirebaseAvailable()) {
        try {
          const result = await firebaseDatabaseService.addExpenseLog(expenseDataWithPhoto);
          if (result.success) {
            await carCareDB.updateExpenseLog(localId, { 
              synced: true, 
              firebaseId: result.id 
            });
            console.log('Expense log added and synced to Firebase');
            return result.id;
          }
        } catch (error) {
          console.warn('Failed to sync expense log to Firebase:', error);
        }
      }

      console.log('Expense log added locally, will sync when online');
      return localId;
    } catch (error) {
      console.error('Error adding expense log:', error);
      throw error;
    }
  }

  async getExpenseLogs(vehicleId = null) {
    try {
      // Try Firebase first if available
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.getExpenseLogs(vehicleId);
        if (result.success) {
          // Update local cache
          for (const expenseLog of result.data) {
            await carCareDB.addOrUpdateExpenseLog({
              ...expenseLog,
              synced: true,
              firebaseId: expenseLog.id
            });
          }
          return result.data.sort((a, b) => new Date(b.date) - new Date(a.date));
        }
      }

      // Fallback to IndexedDB
      const logs = await carCareDB.getExpenseLogs(vehicleId);
      return logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error('Error getting expense logs:', error);
      const logs = await carCareDB.getExpenseLogs(vehicleId);
      return logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
  }

  // Settings Methods
  async saveSettings(settings) {
    try {
      // Save to IndexedDB first
      await carCareDB.saveSettings({
        ...settings,
        synced: false,
        updatedAt: new Date().toISOString()
      });

      // Try to sync to Firebase
      if (this.isFirebaseAvailable()) {
        try {
          const result = await firebaseDatabaseService.saveSettings(settings);
          if (result.success) {
            await carCareDB.saveSettings({ 
              ...settings, 
              synced: true 
            });
            console.log('Settings saved and synced to Firebase');
          }
        } catch (error) {
          console.warn('Failed to sync settings to Firebase:', error);
        }
      }

      return true;
    } catch (error) {
      console.error('Error saving settings:', error);
      return false;
    }
  }

  async getSettings() {
    try {
      // Try Firebase first if available
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.getSettings();
        if (result.success) {
          // Update local cache
          await carCareDB.saveSettings({
            ...result.data,
            synced: true
          });
          return result.data;
        }
      }

      // Fallback to IndexedDB
      return await carCareDB.getSettings();
    } catch (error) {
      console.error('Error getting settings:', error);
      return await carCareDB.getSettings();
    }
  }

  // Authentication Methods
  async signIn(email, password) {
    const result = await firebaseAuthService.signIn(email, password);
    if (result.success) {
      // Sync offline data after successful sign in
      setTimeout(() => this.syncOfflineData(), 1000);
    }
    return result;
  }

  async signUp(email, password, displayName) {
    const result = await firebaseAuthService.signUp(email, password, displayName);
    if (result.success) {
      // Create user profile
      try {
        await firebaseDatabaseService.createUserProfile({
          displayName,
          email,
          createdAt: new Date().toISOString()
        });
      } catch (error) {
        console.warn('Failed to create user profile:', error);
      }
    }
    return result;
  }

  async signOut() {
    const result = await firebaseAuthService.signOut();
    if (result.success) {
      // Clear local data on sign out
      await carCareDB.clearAllData();
    }
    return result;
  }

  async signInWithGoogle() {
    const result = await firebaseAuthService.signInWithGoogle();
    if (result.success) {
      // Sync offline data after successful sign in
      setTimeout(() => this.syncOfflineData(), 1000);
    }
    return result;
  }

  async signInAnonymously() {
    const result = await firebaseAuthService.signInAnonymously();
    return result;
  }

  getCurrentUser() {
    return firebaseAuthService.getCurrentUser();
  }

  isAuthenticated() {
    return firebaseAuthService.isAuthenticated();
  }

  // Storage Methods
  async uploadReceiptPhoto(file, expenseId, vehicleId) {
    if (!this.isFirebaseAvailable()) {
      throw new Error('Firebase not available for photo upload');
    }
    return await firebaseStorageService.uploadReceiptPhoto(file, expenseId, vehicleId);
  }

  async uploadVehiclePhoto(file, vehicleId, photoType) {
    if (!this.isFirebaseAvailable()) {
      throw new Error('Firebase not available for photo upload');
    }
    return await firebaseStorageService.uploadVehiclePhoto(file, vehicleId, photoType);
  }

  // Data Export/Import
  async exportData() {
    try {
      if (this.isFirebaseAvailable()) {
        const result = await firebaseDatabaseService.exportUserData();
        if (result.success) {
          return result.data;
        }
      }

      // Fallback to local export
      return await carCareDB.exportData();
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  async importData(data) {
    try {
      await carCareDB.importData(data);
      console.log('Data imported successfully');
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  // Utility Methods
  getConnectionStatus() {
    return {
      isOnline: this.isOnline,
      isAuthenticated: this.isAuthenticated(),
      isFirebaseAvailable: this.isFirebaseAvailable(),
      syncQueueLength: this.syncQueue.length
    };
  }

  async forceSyncAll() {
    if (this.isFirebaseAvailable()) {
      await this.syncOfflineData();
    } else {
      console.warn('Cannot sync: Firebase not available');
    }
  }

  async clearAllData() {
    try {
      await carCareDB.clearAllData();
      console.log('All local data cleared successfully');
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }

  async getDatabaseStats() {
    try {
      return await carCareDB.getDatabaseStats();
    } catch (error) {
      console.error('Error getting database stats:', error);
      return {};
    }
  }
}

// Create and export singleton instance
const enhancedDataService = new EnhancedDataService();
export default enhancedDataService;

