import { Routes, Route, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { 
  Home, 
  Car, 
  Fuel, 
  Wrench, 
  BarChart3, 
  Settings,
  Bell,
  Plus,
  Wifi,
  WifiOff
} from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import './App.css'

// Import services
import dataService from './services/dataService.js'

// Import page components
import Dashboard from './components/pages/Dashboard'
import VehicleDetails from './components/pages/VehicleDetails'
import FuelLog from './components/pages/FuelLog'
import ServiceHistory from './components/pages/ServiceHistory'
import Analytics from './components/pages/Analytics'
import SettingsPage from './components/pages/Settings'
import VehicleRegistration from './components/pages/VehicleRegistration'

// Loading component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-emerald-600 rounded-lg flex items-center justify-center mb-4 mx-auto animate-pulse">
          <Car className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Loading CarCare Pakistan
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Initializing offline database...
        </p>
        <div className="mt-4 w-48 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto overflow-hidden">
          <div className="h-full bg-emerald-600 rounded-full animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}

// Bottom navigation component
function BottomNavigation() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/vehicle', icon: Car, label: 'Vehicle' },
    { path: '/fuel', icon: Fuel, label: 'Fuel' },
    { path: '/service', icon: Wrench, label: 'Service' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 z-50">
      <div className="flex justify-around items-center py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <a
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                isActive 
                  ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <Icon size={20} />
              <span className="text-xs mt-1 font-medium">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

// Header component
function Header({ isOnline, hasNotifications }) {
  return (
    <header className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-40">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Car className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            CarCare Pakistan
          </h1>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Online/Offline indicator */}
          <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs ${
            isOnline 
              ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' 
              : 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400'
          }`}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span>{isOnline ? 'Online' : 'Offline'}</span>
          </div>
          
          <Button variant="ghost" size="sm" className="relative">
            <Bell size={20} />
            {hasNotifications && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            )}
          </Button>
          <Button variant="ghost" size="sm">
            <Plus size={20} />
          </Button>
        </div>
      </div>
    </header>
  );
}

// Main App component
function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasNotifications, setHasNotifications] = useState(true);
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    initializeApp();
    
    // Handle online/offline status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Handle PWA install prompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      
      // Initialize data service
      const initialized = await dataService.init();
      if (!initialized) {
        console.error('Failed to initialize data service');
      }

      // Load user vehicles
      await loadVehicles();

      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing app:', error);
      setIsLoading(false);
    }
  };

  const loadVehicles = async () => {
    try {
      const userVehicles = await dataService.getVehicles();
      setVehicles(userVehicles);
    } catch (error) {
      console.error('Error loading vehicles:', error);
    }
  };

  const handleVehicleAdded = async () => {
    await loadVehicles();
  };

  const handleInstallApp = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      console.log('Install prompt outcome:', outcome);
      setInstallPrompt(null);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header isOnline={isOnline} hasNotifications={hasNotifications} />
      
      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed top-16 left-4 right-4 bg-orange-500 text-white px-4 py-2 rounded-lg z-50 text-sm text-center">
          You're offline. Some features may be limited.
        </div>
      )}
      
      {/* Install app prompt */}
      {installPrompt && (
        <div className="fixed top-16 left-4 right-4 bg-emerald-600 text-white px-4 py-3 rounded-lg z-50 flex items-center justify-between">
          <span className="text-sm">Install CarCare Pakistan for better experience</span>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={handleInstallApp}
            className="ml-2"
          >
            Install
          </Button>
        </div>
      )}
      
      {/* Main content area with padding for fixed header and bottom nav */}
      <main className="pt-16 pb-20 px-4">
        <Routes>
          <Route 
            path="/" 
            element={
              <Dashboard 
                vehicles={vehicles} 
                onRefresh={loadVehicles}
              />
            } 
          />
          <Route 
            path="/vehicle" 
            element={
              <VehicleDetails 
                vehicles={vehicles}
                onRefresh={loadVehicles}
              />
            } 
          />
          <Route 
            path="/vehicle/register" 
            element={
              <VehicleRegistration 
                onVehicleAdded={handleVehicleAdded}
              />
            } 
          />
          <Route 
            path="/fuel" 
            element={
              <FuelLog 
                vehicles={vehicles}
              />
            } 
          />
          <Route 
            path="/service" 
            element={
              <ServiceHistory 
                vehicles={vehicles}
              />
            } 
          />
          <Route 
            path="/analytics" 
            element={
              <Analytics 
                vehicles={vehicles}
              />
            } 
          />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
      
      <BottomNavigation />
    </div>
  );
}

export default App
