// Firebase Configuration for CarCare Pakistan
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration
// Note: In a real production app, these would be environment variables
const firebaseConfig = {
  apiKey: "demo-api-key-carcare-pakistan",
  authDomain: "carcare-pakistan.firebaseapp.com",
  projectId: "carcare-pakistan",
  storageBucket: "carcare-pakistan.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456789012345",
  measurementId: "G-ABCDEF1234"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics (only in production)
let analytics = null;
if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
  try {
    analytics = getAnalytics(app);
  } catch (error) {
    console.warn('Analytics not available:', error);
  }
}
export { analytics };

// Initialize Messaging (only in supported browsers)
let messaging = null;
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    messaging = getMessaging(app);
  } catch (error) {
    console.warn('Messaging not available:', error);
  }
}

// Development mode: Connect to emulators
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  const useEmulators = false; // Set to true to use Firebase emulators
  
  if (useEmulators) {
    try {
      // Connect to Auth emulator
      connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
      
      // Connect to Firestore emulator
      connectFirestoreEmulator(db, 'localhost', 8080);
      
      // Connect to Storage emulator
      connectStorageEmulator(storage, 'localhost', 9199);
      
      console.log('Connected to Firebase emulators');
    } catch (error) {
      console.warn('Could not connect to emulators:', error);
    }
  }
}

// Push notification functions
export const requestNotificationPermission = async () => {
  if (!messaging) {
    console.warn('Messaging not supported');
    return null;
  }

  try {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey: 'demo-vapid-key-carcare-pakistan-notifications'
      });
      
      console.log('FCM Token:', token);
      return token;
    } else {
      console.log('Notification permission denied');
      return null;
    }
  } catch (error) {
    console.error('Error getting notification permission:', error);
    return null;
  }
};

// Listen for foreground messages
export const onMessageListener = () => {
  if (!messaging) {
    return Promise.reject('Messaging not supported');
  }

  return new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      console.log('Foreground message received:', payload);
      resolve(payload);
    });
  });
};

// Firebase app instance
export default app;

// Helper function to check if Firebase is available
export const isFirebaseAvailable = () => {
  return !!(auth && db && storage);
};

// Helper function to get current user
export const getCurrentUser = () => {
  return auth.currentUser;
};

// Helper function to check if user is authenticated
export const isAuthenticated = () => {
  return !!auth.currentUser;
};

console.log('Firebase initialized for CarCare Pakistan');

