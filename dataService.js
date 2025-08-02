
class DataService {
  constructor() {
    this.isOnline = navigator.onLine;
    this.carDatabase = null;
    this.isInitialized = false;

    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('App is now online');
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('App is now offline');
    });
  }

  async init() {
    try {
      // Initialize IndexedDB
      await carCareDB.init();
      
      // Load car database
      await this.loadCarDatabase();
      
      this.isInitialized = true;
      console.log('DataService initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize DataService:', error);
      return false;
    }
  }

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