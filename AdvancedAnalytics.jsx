// Advanced Analytics Dashboard with Premium Features for CarCare Pakistan
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  LineChart,
  PieChart,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  Download,
  Share2,
  Settings,
  Crown,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  Info,
  Car,
  Fuel,
  Wrench,
  DollarSign,
  Target,
  Zap,
  Award,
  Users,
  Building,
  Globe,
  Smartphone,
  Clock,
  MapPin,
  BarChart,
  Activity,
  Gauge,
  Calculator,
  FileText,
  Eye,
  EyeOff,
  Star,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  ComposedChart,
  RadialBarChart,
  RadialBar,
  ScatterChart,
  Scatter,
  FunnelChart,
  Funnel,
  LabelList
} from 'recharts';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Switch } from '@/components/ui/switch.jsx';
import { Progress } from '@/components/ui/progress.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert.jsx';
import dataService from '../../services/dataService.js';
import enhancedDataService from '../../services/enhancedDataService.js';

function AdvancedAnalytics({ vehicles }) {
  const [selectedVehicle, setSelectedVehicle] = useState('all');
  const [timeframe, setTimeframe] = useState('6months');
  const [isLoading, setIsLoading] = useState(false);
  const [isPremiumUser, setIsPremiumUser] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Data states
  const [fuelData, setFuelData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);
  const [maintenanceData, setMaintenanceData] = useState([]);
  const [analyticsData, setAnalyticsData] = useState({});
  const [predictiveData, setPredictiveData] = useState({});
  const [benchmarkData, setBenchmarkData] = useState({});

  // Premium features state
  const [premiumFeatures, setPremiumFeatures] = useState({
    advancedCharts: false,
    predictiveAnalytics: false,
    benchmarking: false,
    customReports: false,
    dataExport: false,
    fleetManagement: false,
    businessIntelligence: false,
    apiAccess: false
  });

  useEffect(() => {
    loadAnalyticsData();
    checkPremiumStatus();
  }, [selectedVehicle, timeframe]);

  const loadAnalyticsData = async () => {
    setIsLoading(true);
    try {
      const [fuel, expenses, maintenance] = await Promise.all([
        enhancedDataService.getFuelLogs(selectedVehicle === 'all' ? null : selectedVehicle),
        enhancedDataService.getExpenseLogs(selectedVehicle === 'all' ? null : selectedVehicle),
        enhancedDataService.getMaintenanceLogs(selectedVehicle === 'all' ? null : selectedVehicle)
      ]);

      setFuelData(fuel);
      setExpenseData(expenses);
      setMaintenanceData(maintenance);
      
      // Calculate analytics
      const analytics = calculateAdvancedAnalytics(fuel, expenses, maintenance);
      setAnalyticsData(analytics);

      // Generate predictive data (premium feature)
      if (isPremiumUser) {
        const predictive = generatePredictiveAnalytics(fuel, expenses, maintenance);
        setPredictiveData(predictive);
        
        const benchmark = generateBenchmarkData(analytics);
        setBenchmarkData(benchmark);
      }
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPremiumStatus = async () => {
    try {
      const user = enhancedDataService.getCurrentUser();
      // In a real app, this would check the user's subscription status
      setIsPremiumUser(user?.isPremium || false);
      
      if (user?.isPremium) {
        setPremiumFeatures({
          advancedCharts: true,
          predictiveAnalytics: true,
          benchmarking: true,
          customReports: true,
          dataExport: true,
          fleetManagement: true,
          businessIntelligence: true,
          apiAccess: true
        });
      }
    } catch (error) {
      console.error('Error checking premium status:', error);
    }
  };

  const calculateAdvancedAnalytics = (fuel, expenses, maintenance) => {
    const now = new Date();
    const timeframes = {
      '1month': 30,
      '3months': 90,
      '6months': 180,
      '1year': 365,
      'all': null
    };
    
    const daysBack = timeframes[timeframe];
    const cutoffDate = daysBack ? new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000)) : null;

    // Filter data by timeframe
    const filteredFuel = cutoffDate ? fuel.filter(f => new Date(f.date) >= cutoffDate) : fuel;
    const filteredExpenses = cutoffDate ? expenses.filter(e => new Date(e.date) >= cutoffDate) : expenses;
    const filteredMaintenance = cutoffDate ? maintenance.filter(m => new Date(m.date) >= cutoffDate) : maintenance;

    // Calculate comprehensive metrics
    const totalFuelCost = filteredFuel.reduce((sum, f) => sum + (f.liters * f.pricePerLiter), 0);
    const totalFuelLiters = filteredFuel.reduce((sum, f) => sum + f.liters, 0);
    const totalDistance = filteredFuel.length > 1 ? 
      Math.max(...filteredFuel.map(f => f.odometer)) - Math.min(...filteredFuel.map(f => f.odometer)) : 0;
    
    const averageEfficiency = totalDistance > 0 && totalFuelLiters > 0 ? totalDistance / totalFuelLiters : 0;
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalMaintenanceCost = filteredMaintenance.reduce((sum, m) => sum + m.cost, 0);
    
    const totalCost = totalFuelCost + totalExpenses + totalMaintenanceCost;
    const costPerKm = totalDistance > 0 ? totalCost / totalDistance : 0;

    // Monthly trends
    const monthlyData = {};
    [...filteredFuel, ...filteredExpenses, ...filteredMaintenance].forEach(item => {
      const month = new Date(item.date).toISOString().slice(0, 7);
      if (!monthlyData[month]) {
        monthlyData[month] = { fuel: 0, expenses: 0, maintenance: 0, distance: 0, efficiency: 0 };
      }
      
      if (item.liters) { // Fuel log
        monthlyData[month].fuel += item.liters * item.pricePerLiter;
      } else if (item.amount && !item.serviceType) { // Expense log
        monthlyData[month].expenses += item.amount;
      } else if (item.cost) { // Maintenance log
        monthlyData[month].maintenance += item.cost;
      }
    });

    // Category breakdown
    const expenseCategories = {};
    filteredExpenses.forEach(expense => {
      expenseCategories[expense.category] = (expenseCategories[expense.category] || 0) + expense.amount;
    });

    // Maintenance categories
    const maintenanceCategories = {};
    filteredMaintenance.forEach(maintenance => {
      maintenanceCategories[maintenance.serviceType] = (maintenanceCategories[maintenance.serviceType] || 0) + maintenance.cost;
    });

    // Efficiency trends
    const efficiencyTrend = [];
    for (let i = 1; i < filteredFuel.length; i++) {
      const current = filteredFuel[i];
      const previous = filteredFuel[i - 1];
      const distance = current.odometer - previous.odometer;
      const efficiency = distance / current.liters;
      
      efficiencyTrend.push({
        date: current.date,
        efficiency: efficiency,
        distance: distance,
        cost: current.liters * current.pricePerLiter
      });
    }

    return {
      summary: {
        totalCost,
        totalFuelCost,
        totalExpenses,
        totalMaintenanceCost,
        totalDistance,
        averageEfficiency,
        costPerKm,
        totalFuelLiters,
        averageFuelPrice: totalFuelLiters > 0 ? totalFuelCost / totalFuelLiters : 0
      },
      trends: {
        monthly: Object.keys(monthlyData).sort().map(month => ({
          month,
          ...monthlyData[month],
          total: monthlyData[month].fuel + monthlyData[month].expenses + monthlyData[month].maintenance
        })),
        efficiency: efficiencyTrend
      },
      categories: {
        expenses: Object.keys(expenseCategories).map(category => ({
          category,
          amount: expenseCategories[category],
          percentage: (expenseCategories[category] / totalExpenses) * 100
        })),
        maintenance: Object.keys(maintenanceCategories).map(category => ({
          category,
          amount: maintenanceCategories[category],
          percentage: (maintenanceCategories[category] / totalMaintenanceCost) * 100
        }))
      }
    };
  };

  const generatePredictiveAnalytics = (fuel, expenses, maintenance) => {
    // Simulate predictive analytics (in real app, this would use ML models)
    const now = new Date();
    const predictions = [];
    
    // Generate next 6 months predictions
    for (let i = 1; i <= 6; i++) {
      const futureDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const monthlyAvg = analyticsData.summary?.totalCost / 6 || 0;
      
      predictions.push({
        month: futureDate.toISOString().slice(0, 7),
        predictedCost: monthlyAvg * (1 + (Math.random() - 0.5) * 0.2), // ±10% variation
        confidence: 85 + Math.random() * 10, // 85-95% confidence
        factors: ['Seasonal variation', 'Fuel price trends', 'Maintenance schedule']
      });
    }

    return {
      costPredictions: predictions,
      maintenanceAlerts: [
        { type: 'Engine Oil', dueIn: 15, priority: 'high' },
        { type: 'Brake Service', dueIn: 45, priority: 'medium' },
        { type: 'Air Filter', dueIn: 30, priority: 'low' }
      ],
      recommendations: [
        'Consider switching to a more fuel-efficient route',
        'Schedule preventive maintenance to avoid costly repairs',
        'Monitor tire pressure to improve fuel efficiency'
      ]
    };
  };

  const generateBenchmarkData = (analytics) => {
    // Simulate benchmark data against other users (anonymized)
    return {
      efficiency: {
        userValue: analytics.summary?.averageEfficiency || 0,
        average: 12.5,
        percentile: 75,
        comparison: 'above_average'
      },
      costPerKm: {
        userValue: analytics.summary?.costPerKm || 0,
        average: 8.5,
        percentile: 60,
        comparison: 'average'
      },
      maintenanceCost: {
        userValue: analytics.summary?.totalMaintenanceCost || 0,
        average: 25000,
        percentile: 45,
        comparison: 'below_average'
      }
    };
  };

  const PremiumFeatureGate = ({ feature, children, title }) => {
    if (premiumFeatures[feature]) {
      return children;
    }

    return (
      <Card className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border-2 border-yellow-200 flex items-center justify-center z-10">
          <div className="text-center p-6">
            <Crown className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-gray-600 mb-4">Upgrade to Premium to unlock this feature</p>
            <Button 
              onClick={() => setShowPremiumModal(true)}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600"
            >
              <Crown className="h-4 w-4 mr-2" />
              Upgrade to Premium
            </Button>
          </div>
        </div>
        <div className="opacity-20 pointer-events-none">
          {children}
        </div>
      </Card>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Advanced Analytics</h1>
          <p className="text-gray-600">Comprehensive insights into your vehicle performance and costs</p>
        </div>
        
        <div className="flex items-center gap-3">
          {isPremiumUser && (
            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
              <Crown className="h-3 w-3 mr-1" />
              Premium
            </Badge>
          )}
          
          <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select vehicle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vehicles</SelectItem>
              {vehicles.map((vehicle) => (
                <SelectItem key={vehicle.id} value={vehicle.id}>
                  {vehicle.make} {vehicle.model} ({vehicle.registrationNumber})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">1 Month</SelectItem>
              <SelectItem value="3months">3 Months</SelectItem>
              <SelectItem value="6months">6 Months</SelectItem>
              <SelectItem value="1year">1 Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Cost</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(analyticsData.summary?.totalCost || 0)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+2.5% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Fuel Efficiency</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(analyticsData.summary?.averageEfficiency || 0).toFixed(1)} km/L
                </p>
              </div>
              <Fuel className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              <span className="text-red-600">-0.8% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Distance Traveled</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(analyticsData.summary?.totalDistance || 0).toLocaleString()} km
                </p>
              </div>
              <Car className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+12% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cost per KM</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(analyticsData.summary?.costPerKm || 0)}
                </p>
              </div>
              <Calculator className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <Minus className="h-4 w-4 text-gray-500 mr-1" />
              <span className="text-gray-600">No change</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="predictive">
            <Lock className="h-4 w-4 mr-1" />
            Predictive
          </TabsTrigger>
          <TabsTrigger value="benchmark">
            <Crown className="h-4 w-4 mr-1" />
            Benchmark
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Cost Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Cost Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analyticsData.trends?.monthly || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Area type="monotone" dataKey="fuel" stackId="1" stroke="#8884d8" fill="#8884d8" name="Fuel" />
                    <Area type="monotone" dataKey="maintenance" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Maintenance" />
                    <Area type="monotone" dataKey="expenses" stackId="1" stroke="#ffc658" fill="#ffc658" name="Other Expenses" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Fuel Efficiency Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Fuel Efficiency Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsLineChart data={analyticsData.trends?.efficiency || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="efficiency" stroke="#8884d8" strokeWidth={2} name="Efficiency (km/L)" />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          <PremiumFeatureGate feature="advancedCharts" title="Advanced Trend Analysis">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Cost Composition Over Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <ComposedChart data={analyticsData.trends?.monthly || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="fuel" fill="#8884d8" name="Fuel" />
                      <Bar dataKey="maintenance" fill="#82ca9d" name="Maintenance" />
                      <Line type="monotone" dataKey="total" stroke="#ff7300" strokeWidth={2} name="Total" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Efficiency vs Cost Correlation</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <ScatterChart data={analyticsData.trends?.efficiency || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="efficiency" name="Efficiency" />
                      <YAxis dataKey="cost" name="Cost" />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter name="Efficiency vs Cost" data={analyticsData.trends?.efficiency || []} fill="#8884d8" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </PremiumFeatureGate>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Expense Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Expense Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={analyticsData.categories?.expenses || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percentage }) => `${category}: ${percentage.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {(analyticsData.categories?.expenses || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Maintenance Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsBarChart data={analyticsData.categories?.maintenance || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Bar dataKey="amount" fill="#82ca9d" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Predictive Tab */}
        <TabsContent value="predictive" className="space-y-6">
          <PremiumFeatureGate feature="predictiveAnalytics" title="Predictive Analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cost Predictions */}
              <Card>
                <CardHeader>
                  <CardTitle>Cost Predictions (Next 6 Months)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={predictiveData.costPredictions || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Area type="monotone" dataKey="predictedCost" stroke="#ff7300" fill="#ff7300" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Maintenance Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Maintenance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(predictiveData.maintenanceAlerts || []).map((alert, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          alert.priority === 'high' ? 'bg-red-500' :
                          alert.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`} />
                        <div>
                          <p className="font-medium">{alert.type}</p>
                          <p className="text-sm text-gray-600">Due in {alert.dueIn} days</p>
                        </div>
                      </div>
                      <Badge variant={alert.priority === 'high' ? 'destructive' : 'secondary'}>
                        {alert.priority}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>AI Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(predictiveData.recommendations || []).map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <Zap className="h-5 w-5 text-blue-600 mt-0.5" />
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </PremiumFeatureGate>
        </TabsContent>

        {/* Benchmark Tab */}
        <TabsContent value="benchmark" className="space-y-6">
          <PremiumFeatureGate feature="benchmarking" title="Industry Benchmarking">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Efficiency Benchmark */}
              <Card>
                <CardHeader>
                  <CardTitle>Fuel Efficiency</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">
                      {benchmarkData.efficiency?.percentile || 0}th
                    </p>
                    <p className="text-sm text-gray-600">Percentile</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Your efficiency</span>
                      <span>{(benchmarkData.efficiency?.userValue || 0).toFixed(1)} km/L</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Average</span>
                      <span>{(benchmarkData.efficiency?.average || 0).toFixed(1)} km/L</span>
                    </div>
                  </div>
                  <Progress value={benchmarkData.efficiency?.percentile || 0} className="h-2" />
                </CardContent>
              </Card>

              {/* Cost per KM Benchmark */}
              <Card>
                <CardHeader>
                  <CardTitle>Cost per KM</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">
                      {benchmarkData.costPerKm?.percentile || 0}th
                    </p>
                    <p className="text-sm text-gray-600">Percentile</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Your cost</span>
                      <span>{formatCurrency(benchmarkData.costPerKm?.userValue || 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Average</span>
                      <span>{formatCurrency(benchmarkData.costPerKm?.average || 0)}</span>
                    </div>
                  </div>
                  <Progress value={benchmarkData.costPerKm?.percentile || 0} className="h-2" />
                </CardContent>
              </Card>

              {/* Maintenance Cost Benchmark */}
              <Card>
                <CardHeader>
                  <CardTitle>Maintenance Cost</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">
                      {benchmarkData.maintenanceCost?.percentile || 0}th
                    </p>
                    <p className="text-sm text-gray-600">Percentile</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Your cost</span>
                      <span>{formatCurrency(benchmarkData.maintenanceCost?.userValue || 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Average</span>
                      <span>{formatCurrency(benchmarkData.maintenanceCost?.average || 0)}</span>
                    </div>
                  </div>
                  <Progress value={benchmarkData.maintenanceCost?.percentile || 0} className="h-2" />
                </CardContent>
              </Card>
            </div>
          </PremiumFeatureGate>
        </TabsContent>
      </Tabs>

      {/* Premium Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-6 w-6 text-yellow-500" />
                Upgrade to Premium
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900 mb-2">PKR 999/month</p>
                <p className="text-gray-600">Unlock all premium features</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Advanced analytics & charts</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Predictive maintenance alerts</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Industry benchmarking</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Custom reports & data export</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Fleet management tools</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowPremiumModal(false)}
                >
                  Maybe Later
                </Button>
                <Button 
                  className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600"
                  onClick={() => {
                    // In a real app, this would redirect to payment
                    alert('Redirecting to payment gateway...');
                    setShowPremiumModal(false);
                  }}
                >
                  Upgrade Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default AdvancedAnalytics;

