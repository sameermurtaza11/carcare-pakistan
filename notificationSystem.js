// Notification System for CarCare Pakistan
// Handles push notifications, browser notifications, and in-app alerts

class NotificationSystem {
  constructor() {
    this.isSupported = 'Notification' in window;
    this.permission = this.isSupported ? Notification.permission : 'denied';
    this.serviceWorkerRegistration = null;
    this.notificationQueue = [];
    this.settings = this.loadSettings();
  }

  // Initialize notification system
  async initialize() {
    try {
      // Register service worker for push notifications
      if ('serviceWorker' in navigator) {
        this.serviceWorkerRegistration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered for notifications');
      }

      // Request notification permission if not already granted
      if (this.isSupported && this.permission === 'default') {
        await this.requestPermission();
      }

      // Set up periodic maintenance checks
      this.setupMaintenanceChecks();
      
      return true;
    } catch (error) {
      console.error('Error initializing notification system:', error);
      return false;
    }
  }

  // Request notification permission
  async requestPermission() {
    if (!this.isSupported) {
      console.warn('Notifications not supported in this browser');
      return false;
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  // Load notification settings from localStorage
  loadSettings() {
    try {
      const saved = localStorage.getItem('carcare_notification_settings');
      return saved ? JSON.parse(saved) : {
        maintenanceReminders: true,
        fuelEfficiencyAlerts: true,
        overdueServices: true,
        weeklyReports: false,
        soundEnabled: true,
        vibrationEnabled: true,
        reminderDays: [7, 3, 1], // Days before due date to send reminders
        quietHours: {
          enabled: true,
          start: '22:00',
          end: '08:00'
        }
      };
    } catch (error) {
      console.error('Error loading notification settings:', error);
      return {};
    }
  }

  // Save notification settings
  saveSettings(settings) {
    try {
      this.settings = { ...this.settings, ...settings };
      localStorage.setItem('carcare_notification_settings', JSON.stringify(this.settings));
      return true;
    } catch (error) {
      console.error('Error saving notification settings:', error);
      return false;
    }
  }

  // Check if current time is within quiet hours
  isQuietTime() {
    if (!this.settings.quietHours?.enabled) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMin] = this.settings.quietHours.start.split(':').map(Number);
    const [endHour, endMin] = this.settings.quietHours.end.split(':').map(Number);
    
    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime <= endTime;
    } else {
      // Quiet hours span midnight
      return currentTime >= startTime || currentTime <= endTime;
    }
  }

  // Send browser notification
  async sendNotification(title, options = {}) {
    if (!this.isSupported || this.permission !== 'granted') {
      console.warn('Cannot send notification: permission not granted');
      return false;
    }

    if (this.isQuietTime() && !options.urgent) {
      console.log('Notification queued due to quiet hours');
      this.queueNotification(title, options);
      return false;
    }

    try {
      const notification = new Notification(title, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: this.settings.vibrationEnabled ? [200, 100, 200] : undefined,
        requireInteraction: options.urgent || false,
        ...options
      });

      // Auto-close non-urgent notifications after 5 seconds
      if (!options.urgent) {
        setTimeout(() => notification.close(), 5000);
      }

      // Handle notification click
      notification.onclick = () => {
        window.focus();
        if (options.url) {
          window.location.href = options.url;
        }
        notification.close();
      };

      return true;
    } catch (error) {
      console.error('Error sending notification:', error);
      return false;
    }
  }

  // Queue notification for later delivery
  queueNotification(title, options) {
    this.notificationQueue.push({
      title,
      options,
      timestamp: Date.now()
    });

    // Limit queue size
    if (this.notificationQueue.length > 50) {
      this.notificationQueue = this.notificationQueue.slice(-50);
    }
  }

  // Process queued notifications (called when quiet hours end)
  processQueuedNotifications() {
    if (this.isQuietTime()) return;

    const now = Date.now();
    const validNotifications = this.notificationQueue.filter(
      notif => now - notif.timestamp < 24 * 60 * 60 * 1000 // 24 hours
    );

    validNotifications.forEach(notif => {
      this.sendNotification(notif.title, notif.options);
    });

    this.notificationQueue = [];
  }

  // Send maintenance reminder notification
  async sendMaintenanceReminder(maintenanceItem, vehicle) {
    if (!this.settings.maintenanceReminders) return false;

    const { service, daysUntilDue, isOverdue, urgency } = maintenanceItem;
    
    let title, body, urgent = false;

    if (isOverdue) {
      title = `🚨 Overdue: ${service.name}`;
      body = `Your ${vehicle.year} ${vehicle.make} ${vehicle.model} needs ${service.name}. ${Math.abs(daysUntilDue)} days overdue!`;
      urgent = true;
    } else if (daysUntilDue <= 1) {
      title = `⚠️ Due Today: ${service.name}`;
      body = `${service.name} is due today for your ${vehicle.make} ${vehicle.model}`;
      urgent = true;
    } else if (daysUntilDue <= 3) {
      title = `🔧 Due Soon: ${service.name}`;
      body = `${service.name} due in ${daysUntilDue} days for your ${vehicle.make} ${vehicle.model}`;
    } else {
      title = `📅 Reminder: ${service.name}`;
      body = `${service.name} due in ${daysUntilDue} days for your ${vehicle.make} ${vehicle.model}`;
    }

    return await this.sendNotification(title, {
      body,
      urgent,
      tag: `maintenance_${vehicle.id}_${service.name}`,
      url: '/service',
      actions: [
        {
          action: 'schedule',
          title: 'Schedule Service'
        },
        {
          action: 'dismiss',
          title: 'Dismiss'
        }
      ]
    });
  }

  // Send fuel efficiency alert
  async sendFuelEfficiencyAlert(vehicle, efficiency, expectedEfficiency) {
    if (!this.settings.fuelEfficiencyAlerts) return false;

    const difference = ((efficiency - expectedEfficiency) / expectedEfficiency) * 100;
    
    if (difference < -15) { // 15% below expected
      const title = '📉 Poor Fuel Efficiency Alert';
      const body = `Your ${vehicle.make} ${vehicle.model} is getting ${efficiency.toFixed(1)} km/L, ${Math.abs(difference).toFixed(1)}% below expected. Consider a service check.`;
      
      return await this.sendNotification(title, {
        body,
        tag: `fuel_efficiency_${vehicle.id}`,
        url: '/fuel',
        actions: [
          {
            action: 'view_tips',
            title: 'View Tips'
          },
          {
            action: 'schedule_service',
            title: 'Schedule Service'
          }
        ]
      });
    }

    return false;
  }

  // Send weekly report notification
  async sendWeeklyReport(reportData) {
    if (!this.settings.weeklyReports) return false;

    const { totalDistance, totalFuelCost, averageEfficiency, upcomingMaintenance } = reportData;

    const title = '📊 Weekly CarCare Report';
    const body = `This week: ${totalDistance}km driven, PKR ${totalFuelCost} fuel cost, ${averageEfficiency.toFixed(1)} km/L efficiency. ${upcomingMaintenance} services due soon.`;

    return await this.sendNotification(title, {
      body,
      tag: 'weekly_report',
      url: '/analytics',
      requireInteraction: false
    });
  }

  // Setup periodic maintenance checks
  setupMaintenanceChecks() {
    // Check for due maintenance every hour
    setInterval(() => {
      this.checkMaintenanceDue();
    }, 60 * 60 * 1000);

    // Process queued notifications every 30 minutes
    setInterval(() => {
      this.processQueuedNotifications();
    }, 30 * 60 * 1000);

    // Initial check after 5 seconds
    setTimeout(() => {
      this.checkMaintenanceDue();
    }, 5000);
  }

  // Check for due maintenance and send notifications
  async checkMaintenanceDue() {
    try {
      // This would integrate with your data service
      // For now, we'll simulate the check
      console.log('Checking for due maintenance...');
      
      // In a real implementation, you would:
      // 1. Get all vehicles from dataService
      // 2. Calculate due maintenance for each vehicle
      // 3. Send notifications for items due within reminder days
      // 4. Track which notifications have been sent to avoid duplicates
      
    } catch (error) {
      console.error('Error checking maintenance due:', error);
    }
  }

  // Schedule a specific maintenance reminder
  scheduleMaintenanceReminder(maintenanceItem, vehicle, reminderDate) {
    const now = new Date();
    const reminder = new Date(reminderDate);
    const delay = reminder.getTime() - now.getTime();

    if (delay > 0) {
      setTimeout(() => {
        this.sendMaintenanceReminder(maintenanceItem, vehicle);
      }, delay);

      console.log(`Maintenance reminder scheduled for ${reminder.toLocaleString()}`);
      return true;
    }

    return false;
  }

  // Send test notification
  async sendTestNotification() {
    return await this.sendNotification('🔧 CarCare Pakistan', {
      body: 'Notifications are working! You\'ll receive maintenance reminders and alerts.',
      tag: 'test_notification',
      requireInteraction: false
    });
  }

  // Get notification statistics
  getNotificationStats() {
    return {
      isSupported: this.isSupported,
      permission: this.permission,
      queuedNotifications: this.notificationQueue.length,
      settings: this.settings,
      serviceWorkerRegistered: !!this.serviceWorkerRegistration
    };
  }

  // Clear all notifications
  clearAllNotifications() {
    this.notificationQueue = [];
    
    // Clear browser notifications if supported
    if ('serviceWorker' in navigator && this.serviceWorkerRegistration) {
      this.serviceWorkerRegistration.getNotifications().then(notifications => {
        notifications.forEach(notification => notification.close());
      });
    }
  }
}

// Create and export singleton instance
const notificationSystem = new NotificationSystem();

// Auto-initialize when module is loaded
if (typeof window !== 'undefined') {
  notificationSystem.initialize().then(success => {
    if (success) {
      console.log('CarCare notification system initialized successfully');
    } else {
      console.warn('CarCare notification system initialization failed');
    }
  });
}

export default notificationSystem;

// Export individual functions for convenience
export const {
  requestPermission,
  sendNotification,
  sendMaintenanceReminder,
  sendFuelEfficiencyAlert,
  sendWeeklyReport,
  scheduleMaintenanceReminder,
  sendTestNotification,
  saveSettings,
  getNotificationStats,
  clearAllNotifications
} = notificationSystem;

