// Premium Subscription Service for CarCare Pakistan
import enhancedDataService from './enhancedDataService.js';
import firebaseDatabaseService from './firebaseDatabase.js';

class PremiumService {
  constructor() {
    this.subscriptionPlans = {
      free: {
        id: 'free',
        name: 'Free',
        price: 0,
        currency: 'PKR',
        interval: 'month',
        features: {
          vehicles: 1,
          fuelLogs: 50,
          maintenanceLogs: 20,
          expenseLogs: 30,
          basicAnalytics: true,
          dataExport: false,
          advancedCharts: false,
          predictiveAnalytics: false,
          benchmarking: false,
          customReports: false,
          fleetManagement: false,
          businessIntelligence: false,
          apiAccess: false,
          prioritySupport: false,
          cloudStorage: '100MB'
        }
      },
      premium: {
        id: 'premium',
        name: 'Premium',
        price: 999,
        currency: 'PKR',
        interval: 'month',
        features: {
          vehicles: 5,
          fuelLogs: -1, // unlimited
          maintenanceLogs: -1,
          expenseLogs: -1,
          basicAnalytics: true,
          dataExport: true,
          advancedCharts: true,
          predictiveAnalytics: true,
          benchmarking: true,
          customReports: true,
          fleetManagement: false,
          businessIntelligence: false,
          apiAccess: false,
          prioritySupport: true,
          cloudStorage: '1GB'
        }
      },
      business: {
        id: 'business',
        name: 'Business',
        price: 2999,
        currency: 'PKR',
        interval: 'month',
        features: {
          vehicles: -1, // unlimited
          fuelLogs: -1,
          maintenanceLogs: -1,
          expenseLogs: -1,
          basicAnalytics: true,
          dataExport: true,
          advancedCharts: true,
          predictiveAnalytics: true,
          benchmarking: true,
          customReports: true,
          fleetManagement: true,
          businessIntelligence: true,
          apiAccess: true,
          prioritySupport: true,
          cloudStorage: '10GB'
        }
      }
    };

    this.currentSubscription = null;
    this.subscriptionStatus = 'free';
    this.trialEndDate = null;
    this.usageStats = {};
  }

  // Initialize premium service
  async init() {
    try {
      await this.loadSubscriptionStatus();
      await this.loadUsageStats();
      console.log('Premium service initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize premium service:', error);
      return false;
    }
  }

  // Load user's subscription status
  async loadSubscriptionStatus() {
    try {
      const user = enhancedDataService.getCurrentUser();
      if (!user) {
        this.subscriptionStatus = 'free';
        return;
      }

      // In a real app, this would fetch from Firebase or payment provider
      const settings = await enhancedDataService.getSettings();
      this.currentSubscription = settings.subscription || {
        plan: 'free',
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: null,
        trialEndDate: null
      };

      this.subscriptionStatus = this.currentSubscription.status;
      this.trialEndDate = this.currentSubscription.trialEndDate;

      console.log('Subscription status loaded:', this.subscriptionStatus);
    } catch (error) {
      console.error('Error loading subscription status:', error);
      this.subscriptionStatus = 'free';
    }
  }

  // Load usage statistics
  async loadUsageStats() {
    try {
      const [vehicles, fuelLogs, maintenanceLogs, expenseLogs] = await Promise.all([
        enhancedDataService.getVehicles(),
        enhancedDataService.getFuelLogs(),
        enhancedDataService.getMaintenanceLogs(),
        enhancedDataService.getExpenseLogs()
      ]);

      this.usageStats = {
        vehicles: vehicles.length,
        fuelLogs: fuelLogs.length,
        maintenanceLogs: maintenanceLogs.length,
        expenseLogs: expenseLogs.length,
        lastUpdated: new Date().toISOString()
      };

      console.log('Usage stats loaded:', this.usageStats);
    } catch (error) {
      console.error('Error loading usage stats:', error);
      this.usageStats = {
        vehicles: 0,
        fuelLogs: 0,
        maintenanceLogs: 0,
        expenseLogs: 0,
        lastUpdated: new Date().toISOString()
      };
    }
  }

  // Get current subscription plan
  getCurrentPlan() {
    const planId = this.currentSubscription?.plan || 'free';
    return this.subscriptionPlans[planId];
  }

  // Check if user has access to a feature
  hasFeature(featureName) {
    const currentPlan = this.getCurrentPlan();
    return currentPlan.features[featureName] === true;
  }

  // Check if user has reached usage limit for a feature
  hasUsageLimit(featureName) {
    const currentPlan = this.getCurrentPlan();
    const limit = currentPlan.features[featureName];
    
    if (limit === -1) return false; // unlimited
    if (limit === true || limit === false) return false; // boolean feature
    
    const currentUsage = this.usageStats[featureName] || 0;
    return currentUsage >= limit;
  }

  // Get usage information for a feature
  getUsageInfo(featureName) {
    const currentPlan = this.getCurrentPlan();
    const limit = currentPlan.features[featureName];
    const currentUsage = this.usageStats[featureName] || 0;

    return {
      current: currentUsage,
      limit: limit === -1 ? 'Unlimited' : limit,
      percentage: limit === -1 ? 0 : (currentUsage / limit) * 100,
      remaining: limit === -1 ? 'Unlimited' : Math.max(0, limit - currentUsage),
      hasReachedLimit: this.hasUsageLimit(featureName)
    };
  }

  // Check if user can perform an action
  canPerformAction(actionType) {
    switch (actionType) {
      case 'add_vehicle':
        return !this.hasUsageLimit('vehicles');
      case 'add_fuel_log':
        return !this.hasUsageLimit('fuelLogs');
      case 'add_maintenance_log':
        return !this.hasUsageLimit('maintenanceLogs');
      case 'add_expense_log':
        return !this.hasUsageLimit('expenseLogs');
      case 'export_data':
        return this.hasFeature('dataExport');
      case 'advanced_charts':
        return this.hasFeature('advancedCharts');
      case 'predictive_analytics':
        return this.hasFeature('predictiveAnalytics');
      case 'benchmarking':
        return this.hasFeature('benchmarking');
      case 'custom_reports':
        return this.hasFeature('customReports');
      case 'fleet_management':
        return this.hasFeature('fleetManagement');
      case 'business_intelligence':
        return this.hasFeature('businessIntelligence');
      case 'api_access':
        return this.hasFeature('apiAccess');
      default:
        return false;
    }
  }

  // Get upgrade suggestions based on current usage
  getUpgradeSuggestions() {
    const suggestions = [];
    const currentPlan = this.getCurrentPlan();

    // Check usage limits
    Object.keys(this.usageStats).forEach(feature => {
      const usageInfo = this.getUsageInfo(feature);
      if (usageInfo.percentage > 80) {
        suggestions.push({
          type: 'usage_limit',
          feature: feature,
          message: `You're using ${usageInfo.percentage.toFixed(0)}% of your ${feature} limit`,
          severity: usageInfo.percentage > 95 ? 'high' : 'medium'
        });
      }
    });

    // Check missing features
    if (currentPlan.id === 'free') {
      suggestions.push({
        type: 'missing_feature',
        feature: 'advancedCharts',
        message: 'Unlock advanced charts and visualizations',
        severity: 'low'
      });
      suggestions.push({
        type: 'missing_feature',
        feature: 'predictiveAnalytics',
        message: 'Get AI-powered maintenance predictions',
        severity: 'medium'
      });
    }

    if (currentPlan.id !== 'business') {
      suggestions.push({
        type: 'missing_feature',
        feature: 'fleetManagement',
        message: 'Manage multiple vehicles with fleet tools',
        severity: 'low'
      });
    }

    return suggestions;
  }

  // Start free trial
  async startFreeTrial(planId = 'premium', trialDays = 14) {
    try {
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + trialDays);

      const trialSubscription = {
        plan: planId,
        status: 'trial',
        startDate: new Date().toISOString(),
        endDate: null,
        trialEndDate: trialEndDate.toISOString(),
        trialDays: trialDays
      };

      await this.saveSubscription(trialSubscription);
      
      return {
        success: true,
        message: `${trialDays}-day free trial started!`,
        trialEndDate: trialEndDate.toISOString()
      };
    } catch (error) {
      console.error('Error starting free trial:', error);
      return {
        success: false,
        error: 'Failed to start free trial'
      };
    }
  }

  // Upgrade subscription
  async upgradeSubscription(planId, paymentMethod = null) {
    try {
      const plan = this.subscriptionPlans[planId];
      if (!plan) {
        throw new Error('Invalid plan ID');
      }

      // In a real app, this would integrate with payment gateway
      const subscription = {
        plan: planId,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: null, // For monthly subscriptions
        paymentMethod: paymentMethod,
        price: plan.price,
        currency: plan.currency
      };

      await this.saveSubscription(subscription);
      
      return {
        success: true,
        message: `Successfully upgraded to ${plan.name}!`,
        subscription: subscription
      };
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      return {
        success: false,
        error: 'Failed to upgrade subscription'
      };
    }
  }

  // Cancel subscription
  async cancelSubscription() {
    try {
      const cancelledSubscription = {
        ...this.currentSubscription,
        status: 'cancelled',
        cancelledAt: new Date().toISOString()
      };

      await this.saveSubscription(cancelledSubscription);
      
      return {
        success: true,
        message: 'Subscription cancelled successfully'
      };
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return {
        success: false,
        error: 'Failed to cancel subscription'
      };
    }
  }

  // Save subscription to storage
  async saveSubscription(subscription) {
    try {
      this.currentSubscription = subscription;
      this.subscriptionStatus = subscription.status;
      
      const settings = await enhancedDataService.getSettings();
      settings.subscription = subscription;
      
      await enhancedDataService.saveSettings(settings);
      
      console.log('Subscription saved:', subscription);
    } catch (error) {
      console.error('Error saving subscription:', error);
      throw error;
    }
  }

  // Get subscription status
  getSubscriptionStatus() {
    return {
      plan: this.getCurrentPlan(),
      status: this.subscriptionStatus,
      subscription: this.currentSubscription,
      usageStats: this.usageStats,
      suggestions: this.getUpgradeSuggestions(),
      isTrialActive: this.isTrialActive(),
      trialDaysRemaining: this.getTrialDaysRemaining()
    };
  }

  // Check if trial is active
  isTrialActive() {
    if (!this.trialEndDate || this.subscriptionStatus !== 'trial') {
      return false;
    }
    
    return new Date() < new Date(this.trialEndDate);
  }

  // Get remaining trial days
  getTrialDaysRemaining() {
    if (!this.isTrialActive()) {
      return 0;
    }
    
    const now = new Date();
    const trialEnd = new Date(this.trialEndDate);
    const diffTime = trialEnd - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  }

  // Get all available plans
  getAvailablePlans() {
    return Object.values(this.subscriptionPlans);
  }

  // Get plan comparison
  getPlanComparison() {
    const plans = this.getAvailablePlans();
    const features = [
      'vehicles',
      'fuelLogs',
      'maintenanceLogs',
      'expenseLogs',
      'basicAnalytics',
      'dataExport',
      'advancedCharts',
      'predictiveAnalytics',
      'benchmarking',
      'customReports',
      'fleetManagement',
      'businessIntelligence',
      'apiAccess',
      'prioritySupport',
      'cloudStorage'
    ];

    return {
      plans: plans,
      features: features,
      comparison: plans.map(plan => ({
        ...plan,
        featureList: features.map(feature => ({
          name: feature,
          value: plan.features[feature],
          available: plan.features[feature] === true || 
                    (typeof plan.features[feature] === 'number' && plan.features[feature] > 0) ||
                    plan.features[feature] === -1
        }))
      }))
    };
  }

  // Track feature usage
  async trackUsage(featureName, increment = 1) {
    try {
      this.usageStats[featureName] = (this.usageStats[featureName] || 0) + increment;
      this.usageStats.lastUpdated = new Date().toISOString();
      
      // Save to storage periodically
      if (Math.random() < 0.1) { // 10% chance to save
        const settings = await enhancedDataService.getSettings();
        settings.usageStats = this.usageStats;
        await enhancedDataService.saveSettings(settings);
      }
    } catch (error) {
      console.error('Error tracking usage:', error);
    }
  }

  // Generate usage report
  generateUsageReport() {
    const currentPlan = this.getCurrentPlan();
    const report = {
      plan: currentPlan.name,
      period: 'Current Month',
      usage: {},
      recommendations: []
    };

    // Calculate usage for each feature
    Object.keys(currentPlan.features).forEach(feature => {
      if (typeof currentPlan.features[feature] === 'number' && currentPlan.features[feature] !== -1) {
        report.usage[feature] = this.getUsageInfo(feature);
      }
    });

    // Add recommendations
    report.recommendations = this.getUpgradeSuggestions();

    return report;
  }

  // Check if user needs to upgrade
  needsUpgrade(actionType) {
    if (!this.canPerformAction(actionType)) {
      const currentPlan = this.getCurrentPlan();
      const nextPlan = currentPlan.id === 'free' ? 'premium' : 'business';
      
      return {
        needed: true,
        currentPlan: currentPlan.name,
        suggestedPlan: this.subscriptionPlans[nextPlan].name,
        reason: `This feature requires ${this.subscriptionPlans[nextPlan].name} subscription`
      };
    }
    
    return { needed: false };
  }
}

// Create and export singleton instance
const premiumService = new PremiumService();
export default premiumService;

