// Firebase Firestore Database Service for CarCare Pakistan
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  writeBatch,
  runTransaction
} from 'firebase/firestore';
import { db } from '../config/firebase.js';
import firebaseAuthService from './firebaseAuth.js';

class FirebaseDatabaseService {
  constructor() {
    this.collections = {
      users: 'users',
      vehicles: 'vehicles',
      fuelLogs: 'fuelLogs',
      maintenanceLogs: 'maintenanceLogs',
      expenseLogs: 'expenseLogs',
      reminders: 'reminders',
      settings: 'settings',
      notifications: 'notifications'
    };
  }

  // Helper method to get current user ID
  getCurrentUserId() {
    const user = firebaseAuthService.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    return user.uid;
  }

  // Helper method to add user ID and timestamps to data
  addMetadata(data, isUpdate = false) {
    const metadata = {
      userId: this.getCurrentUserId(),
      updatedAt: serverTimestamp()
    };

    if (!isUpdate) {
      metadata.createdAt = serverTimestamp();
    }

    return { ...data, ...metadata };
  }

  // USER MANAGEMENT
  async createUserProfile(userData) {
    try {
      const userId = this.getCurrentUserId();
      const userRef = doc(db, this.collections.users, userId);
      
      const profileData = {
        ...userData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastActive: serverTimestamp()
      };

      await updateDoc(userRef, profileData);
      return { success: true, id: userId };
    } catch (error) {
      console.error('Error creating user profile:', error);
      return { success: false, error: error.message };
    }
  }

  async getUserProfile() {
    try {
      const userId = this.getCurrentUserId();
      const userRef = doc(db, this.collections.users, userId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        return { success: true, data: { id: userSnap.id, ...userSnap.data() } };
      } else {
        return { success: false, error: 'User profile not found' };
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      return { success: false, error: error.message };
    }
  }

  async updateUserProfile(updates) {
    try {
      const userId = this.getCurrentUserId();
      const userRef = doc(db, this.collections.users, userId);
      
      await updateDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp(),
        lastActive: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating user profile:', error);
      return { success: false, error: error.message };
    }
  }

  // VEHICLE MANAGEMENT
  async addVehicle(vehicleData) {
    try {
      const data = this.addMetadata(vehicleData);
      const docRef = await addDoc(collection(db, this.collections.vehicles), data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error adding vehicle:', error);
      return { success: false, error: error.message };
    }
  }

  async getVehicles() {
    try {
      const userId = this.getCurrentUserId();
      const q = query(
        collection(db, this.collections.vehicles),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const vehicles = [];
      
      querySnapshot.forEach((doc) => {
        vehicles.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, data: vehicles };
    } catch (error) {
      console.error('Error getting vehicles:', error);
      return { success: false, error: error.message };
    }
  }

  async getVehicle(vehicleId) {
    try {
      const vehicleRef = doc(db, this.collections.vehicles, vehicleId);
      const vehicleSnap = await getDoc(vehicleRef);

      if (vehicleSnap.exists()) {
        const vehicleData = vehicleSnap.data();
        // Verify ownership
        if (vehicleData.userId !== this.getCurrentUserId()) {
          throw new Error('Access denied');
        }
        return { success: true, data: { id: vehicleSnap.id, ...vehicleData } };
      } else {
        return { success: false, error: 'Vehicle not found' };
      }
    } catch (error) {
      console.error('Error getting vehicle:', error);
      return { success: false, error: error.message };
    }
  }

  async updateVehicle(vehicleId, updates) {
    try {
      const vehicleRef = doc(db, this.collections.vehicles, vehicleId);
      const data = this.addMetadata(updates, true);
      
      await updateDoc(vehicleRef, data);
      return { success: true };
    } catch (error) {
      console.error('Error updating vehicle:', error);
      return { success: false, error: error.message };
    }
  }

  async deleteVehicle(vehicleId) {
    try {
      // Use transaction to delete vehicle and all related data
      await runTransaction(db, async (transaction) => {
        const vehicleRef = doc(db, this.collections.vehicles, vehicleId);
        
        // Delete vehicle
        transaction.delete(vehicleRef);
        
        // Delete related fuel logs, maintenance logs, expense logs, etc.
        const collections = [
          this.collections.fuelLogs,
          this.collections.maintenanceLogs,
          this.collections.expenseLogs,
          this.collections.reminders
        ];

        for (const collectionName of collections) {
          const q = query(
            collection(db, collectionName),
            where('vehicleId', '==', vehicleId)
          );
          const snapshot = await getDocs(q);
          
          snapshot.forEach((doc) => {
            transaction.delete(doc.ref);
          });
        }
      });

      return { success: true };
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      return { success: false, error: error.message };
    }
  }

  // FUEL LOG MANAGEMENT
  async addFuelLog(fuelData) {
    try {
      const data = this.addMetadata(fuelData);
      const docRef = await addDoc(collection(db, this.collections.fuelLogs), data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error adding fuel log:', error);
      return { success: false, error: error.message };
    }
  }

  async getFuelLogs(vehicleId = null) {
    try {
      const userId = this.getCurrentUserId();
      let q;

      if (vehicleId) {
        q = query(
          collection(db, this.collections.fuelLogs),
          where('userId', '==', userId),
          where('vehicleId', '==', vehicleId),
          orderBy('date', 'desc'),
          orderBy('createdAt', 'desc')
        );
      } else {
        q = query(
          collection(db, this.collections.fuelLogs),
          where('userId', '==', userId),
          orderBy('date', 'desc'),
          orderBy('createdAt', 'desc')
        );
      }
      
      const querySnapshot = await getDocs(q);
      const fuelLogs = [];
      
      querySnapshot.forEach((doc) => {
        fuelLogs.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, data: fuelLogs };
    } catch (error) {
      console.error('Error getting fuel logs:', error);
      return { success: false, error: error.message };
    }
  }

  // MAINTENANCE LOG MANAGEMENT
  async addMaintenanceLog(maintenanceData) {
    try {
      const data = this.addMetadata(maintenanceData);
      const docRef = await addDoc(collection(db, this.collections.maintenanceLogs), data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error adding maintenance log:', error);
      return { success: false, error: error.message };
    }
  }

  async getMaintenanceLogs(vehicleId = null) {
    try {
      const userId = this.getCurrentUserId();
      let q;

      if (vehicleId) {
        q = query(
          collection(db, this.collections.maintenanceLogs),
          where('userId', '==', userId),
          where('vehicleId', '==', vehicleId),
          orderBy('date', 'desc'),
          orderBy('createdAt', 'desc')
        );
      } else {
        q = query(
          collection(db, this.collections.maintenanceLogs),
          where('userId', '==', userId),
          orderBy('date', 'desc'),
          orderBy('createdAt', 'desc')
        );
      }
      
      const querySnapshot = await getDocs(q);
      const maintenanceLogs = [];
      
      querySnapshot.forEach((doc) => {
        maintenanceLogs.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, data: maintenanceLogs };
    } catch (error) {
      console.error('Error getting maintenance logs:', error);
      return { success: false, error: error.message };
    }
  }

  // EXPENSE LOG MANAGEMENT
  async addExpenseLog(expenseData) {
    try {
      const data = this.addMetadata(expenseData);
      const docRef = await addDoc(collection(db, this.collections.expenseLogs), data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error adding expense log:', error);
      return { success: false, error: error.message };
    }
  }

  async getExpenseLogs(vehicleId = null) {
    try {
      const userId = this.getCurrentUserId();
      let q;

      if (vehicleId) {
        q = query(
          collection(db, this.collections.expenseLogs),
          where('userId', '==', userId),
          where('vehicleId', '==', vehicleId),
          orderBy('date', 'desc'),
          orderBy('createdAt', 'desc')
        );
      } else {
        q = query(
          collection(db, this.collections.expenseLogs),
          where('userId', '==', userId),
          orderBy('date', 'desc'),
          orderBy('createdAt', 'desc')
        );
      }
      
      const querySnapshot = await getDocs(q);
      const expenseLogs = [];
      
      querySnapshot.forEach((doc) => {
        expenseLogs.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, data: expenseLogs };
    } catch (error) {
      console.error('Error getting expense logs:', error);
      return { success: false, error: error.message };
    }
  }

  // REMINDER MANAGEMENT
  async addReminder(reminderData) {
    try {
      const data = this.addMetadata(reminderData);
      const docRef = await addDoc(collection(db, this.collections.reminders), data);
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error('Error adding reminder:', error);
      return { success: false, error: error.message };
    }
  }

  async getReminders(vehicleId = null) {
    try {
      const userId = this.getCurrentUserId();
      let q;

      if (vehicleId) {
        q = query(
          collection(db, this.collections.reminders),
          where('userId', '==', userId),
          where('vehicleId', '==', vehicleId),
          orderBy('dueDate', 'asc')
        );
      } else {
        q = query(
          collection(db, this.collections.reminders),
          where('userId', '==', userId),
          orderBy('dueDate', 'asc')
        );
      }
      
      const querySnapshot = await getDocs(q);
      const reminders = [];
      
      querySnapshot.forEach((doc) => {
        reminders.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, data: reminders };
    } catch (error) {
      console.error('Error getting reminders:', error);
      return { success: false, error: error.message };
    }
  }

  async updateReminder(reminderId, updates) {
    try {
      const reminderRef = doc(db, this.collections.reminders, reminderId);
      const data = this.addMetadata(updates, true);
      
      await updateDoc(reminderRef, data);
      return { success: true };
    } catch (error) {
      console.error('Error updating reminder:', error);
      return { success: false, error: error.message };
    }
  }

  async deleteReminder(reminderId) {
    try {
      const reminderRef = doc(db, this.collections.reminders, reminderId);
      await deleteDoc(reminderRef);
      return { success: true };
    } catch (error) {
      console.error('Error deleting reminder:', error);
      return { success: false, error: error.message };
    }
  }

  // SETTINGS MANAGEMENT
  async saveSettings(settings) {
    try {
      const userId = this.getCurrentUserId();
      const settingsRef = doc(db, this.collections.settings, userId);
      
      await updateDoc(settingsRef, {
        ...settings,
        updatedAt: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error saving settings:', error);
      return { success: false, error: error.message };
    }
  }

  async getSettings() {
    try {
      const userId = this.getCurrentUserId();
      const settingsRef = doc(db, this.collections.settings, userId);
      const settingsSnap = await getDoc(settingsRef);

      if (settingsSnap.exists()) {
        return { success: true, data: settingsSnap.data() };
      } else {
        // Return default settings
        return { 
          success: true, 
          data: {
            notifications: {
              maintenance: true,
              fuel: true,
              expenses: true
            },
            units: {
              distance: 'km',
              fuel: 'liters',
              currency: 'PKR'
            },
            privacy: {
              analytics: true,
              crashReports: true
            }
          }
        };
      }
    } catch (error) {
      console.error('Error getting settings:', error);
      return { success: false, error: error.message };
    }
  }

  // REAL-TIME LISTENERS
  subscribeToVehicles(callback) {
    try {
      const userId = this.getCurrentUserId();
      const q = query(
        collection(db, this.collections.vehicles),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );

      return onSnapshot(q, (querySnapshot) => {
        const vehicles = [];
        querySnapshot.forEach((doc) => {
          vehicles.push({ id: doc.id, ...doc.data() });
        });
        callback(vehicles);
      });
    } catch (error) {
      console.error('Error subscribing to vehicles:', error);
      return null;
    }
  }

  subscribeToReminders(callback, vehicleId = null) {
    try {
      const userId = this.getCurrentUserId();
      let q;

      if (vehicleId) {
        q = query(
          collection(db, this.collections.reminders),
          where('userId', '==', userId),
          where('vehicleId', '==', vehicleId),
          orderBy('dueDate', 'asc')
        );
      } else {
        q = query(
          collection(db, this.collections.reminders),
          where('userId', '==', userId),
          orderBy('dueDate', 'asc')
        );
      }

      return onSnapshot(q, (querySnapshot) => {
        const reminders = [];
        querySnapshot.forEach((doc) => {
          reminders.push({ id: doc.id, ...doc.data() });
        });
        callback(reminders);
      });
    } catch (error) {
      console.error('Error subscribing to reminders:', error);
      return null;
    }
  }

  // BATCH OPERATIONS
  async batchWrite(operations) {
    try {
      const batch = writeBatch(db);

      operations.forEach(operation => {
        const { type, collection: collectionName, id, data } = operation;
        const docRef = id ? doc(db, collectionName, id) : doc(collection(db, collectionName));

        switch (type) {
          case 'set':
            batch.set(docRef, this.addMetadata(data));
            break;
          case 'update':
            batch.update(docRef, this.addMetadata(data, true));
            break;
          case 'delete':
            batch.delete(docRef);
            break;
        }
      });

      await batch.commit();
      return { success: true };
    } catch (error) {
      console.error('Error in batch write:', error);
      return { success: false, error: error.message };
    }
  }

  // DATA EXPORT
  async exportUserData() {
    try {
      const userId = this.getCurrentUserId();
      const collections = [
        'vehicles',
        'fuelLogs',
        'maintenanceLogs',
        'expenseLogs',
        'reminders'
      ];

      const exportData = {};

      for (const collectionName of collections) {
        const q = query(
          collection(db, collectionName),
          where('userId', '==', userId)
        );
        
        const querySnapshot = await getDocs(q);
        exportData[collectionName] = [];
        
        querySnapshot.forEach((doc) => {
          exportData[collectionName].push({ id: doc.id, ...doc.data() });
        });
      }

      return { success: true, data: exportData };
    } catch (error) {
      console.error('Error exporting user data:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create and export singleton instance
const firebaseDatabaseService = new FirebaseDatabaseService();
export default firebaseDatabaseService;

