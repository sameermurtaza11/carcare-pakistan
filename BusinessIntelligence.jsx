// Business Intelligence Dashboard for CarCare Pakistan
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building,
  Users,
  Car,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  Fuel,
  Wrench,
  DollarSign,
  Calendar,
  Filter,
  Download,
  Share2,
  Settings,
  Eye,
  RefreshCw,
  Zap,
  Globe,
  Smartphone,
  Crown,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus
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
  TreeMap,
  Sankey
} from 'recharts';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx';
import { Progress } from '@/components/ui/progress.jsx';
import { Alert, AlertDescription } from '@/components/ui/alert.jsx';
import enhancedDataService from '../../services/enhancedDataService.js';
import premiumService from '../../services/premiumService.js';

function BusinessIntelligence({ vehicles }) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('3months');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Business data states
  const [fleetData, setFleetData] = useState({});
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [costAnalysis, setCostAnalysis] = useState({});
  const [utilizationData, setUtilizationData] = useState({});
  const [complianceData, setComplianceData] = useState({});
  const [predictiveInsights, setPredictiveInsights] = useState({});

  // Mock departments for business users
  const departments = [
    { id: 'all', name: 'All Departments' },
    { id: 'sales', name: 'Sales Team' },
    { id: 'delivery', name: 'Delivery' },
    { id: 'management', name: 'Management' },
    { id: 'maintenance', name: 'Maintenance' }
  ];

  useEffect(() => {
    loadBusinessIntelligenceData();
  }, [selectedTimeframe, selectedDepartment]);

  const loadBusinessIntelligenceData = async () => {
    setIsLoading(true);
    try {
      // Load all data
      const [fuel, expenses, maintenance] = await Promise.all([
        enhancedDataService.getFuelLogs(),
        enhancedDataService.getExpenseLogs(),
        enhancedDataService.getMaintenanceLogs()
      ]);

      // Calculate business metrics
      const fleet = calculateFleetMetrics(vehicles, fuel, expenses, maintenance);
      const performance = calculatePerformanceMetrics(vehicles, fuel, expenses, maintenance);
      const costs = calculateCostAnalysis(fuel, expenses, maintenance);
      const utilization = calculateUtilizationMetrics(vehicles, fuel);
      const compliance = calculateComplianceMetrics(vehicles, maintenance);
      const predictive = generatePredictiveInsights(fuel, expenses, maintenance);

      setFleetData(fleet);
      setPerformanceMetrics(performance);
      setCostAnalysis(costs);
      setUtilizationData(utilization);
      setComplianceData(compliance);
      setPredictiveInsights(predictive);
    } catch (error) {
      console.error('Error loading business intelligence data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateFleetMetrics = (vehicles, fuel, expenses, maintenance) => {
    const totalVehicles = vehicles.length;
    const activeVehicles = vehicles.filter(v => v.status !== 'inactive').length;
    const totalDistance = fuel.reduce((sum, f) => sum + (f.distance || 0), 0);
    const totalFuelCost = fuel.reduce((sum, f) => sum + (f.liters * f.pricePerLiter), 0);
    const totalMaintenanceCost = maintenance.reduce((sum, m) => sum + m.cost, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // Vehicle age distribution
    const currentYear = new Date().getFullYear();
    const ageDistribution = vehicles.reduce((acc, vehicle) => {
      const age = currentYear - vehicle.year;
      const ageGroup = age <= 2 ? 'New (0-2 years)' : 
                     age <= 5 ? 'Medium (3-5 years)' : 
                     'Old (6+ years)';
      acc[ageGroup] = (acc[ageGroup] || 0) + 1;
      return acc;
    }, {});

    // Make distribution
    const makeDistribution = vehicles.reduce((acc, vehicle) => {
      acc[vehicle.make] = (acc[vehicle.make] || 0) + 1;
      return acc;
    }, {});

    return {
      summary: {
        totalVehicles,
        activeVehicles,
        utilizationRate: totalVehicles > 0 ? (activeVehicles / totalVehicles) * 100 : 0,
        totalDistance,
        totalFuelCost,
        totalMaintenanceCost,
        totalExpenses,
        totalOperatingCost: totalFuelCost + totalMaintenanceCost + totalExpenses
      },
      distribution: {
        age: Object.keys(ageDistribution).map(age => ({
          category: age,
          count: ageDistribution[age],
          percentage: (ageDistribution[age] / totalVehicles) * 100
        })),
        make: Object.keys(makeDistribution).map(make => ({
          category: make,
          count: makeDistribution[make],
          percentage: (makeDistribution[make] / totalVehicles) * 100
        }))
      }
    };
  };

  const calculatePerformanceMetrics = (vehicles, fuel, expenses, maintenance) => {
    // Calculate efficiency metrics per vehicle
    const vehiclePerformance = vehicles.map(vehicle => {
      const vehicleFuel = fuel.filter(f => f.vehicleId === vehicle.id);
      const vehicleExpenses = expenses.filter(e => e.vehicleId === vehicle.id);
      const vehicleMaintenance = maintenance.filter(m => m.vehicleId === vehicle.id);

      const totalDistance = vehicleFuel.reduce((sum, f) => sum + (f.distance || 0), 0);
      const totalFuel = vehicleFuel.reduce((sum, f) => sum + f.liters, 0);
      const efficiency = totalFuel > 0 ? totalDistance / totalFuel : 0;
      const totalCost = vehicleFuel.reduce((sum, f) => sum + (f.liters * f.pricePerLiter), 0) +
                       vehicleExpenses.reduce((sum, e) => sum + e.amount, 0) +
                       vehicleMaintenance.reduce((sum, m) => sum + m.cost, 0);

      return {
        vehicleId: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        make: vehicle.make,
        model: vehicle.model,
        efficiency,
        totalDistance,
        totalCost,
        costPerKm: totalDistance > 0 ? totalCost / totalDistance : 0,
        maintenanceFrequency: vehicleMaintenance.length,
        lastMaintenance: vehicleMaintenance.length > 0 ? 
          Math.max(...vehicleMaintenance.map(m => new Date(m.date).getTime())) : null
      };
    });

    // Top and bottom performers
    const sortedByEfficiency = [...vehiclePerformance].sort((a, b) => b.efficiency - a.efficiency);
    const sortedByCost = [...vehiclePerformance].sort((a, b) => a.costPerKm - b.costPerKm);

    return {
      vehiclePerformance,
      topPerformers: {
        efficiency: sortedByEfficiency.slice(0, 3),
        costEffective: sortedByCost.slice(0, 3)
      },
      bottomPerformers: {
        efficiency: sortedByEfficiency.slice(-3).reverse(),
        costEffective: sortedByCost.slice(-3).reverse()
      },
      averages: {
        efficiency: vehiclePerformance.reduce((sum, v) => sum + v.efficiency, 0) / vehiclePerformance.length,
        costPerKm: vehiclePerformance.reduce((sum, v) => sum + v.costPerKm, 0) / vehiclePerformance.length,
        totalDistance: vehiclePerformance.reduce((sum, v) => sum + v.totalDistance, 0),
        totalCost: vehiclePerformance.reduce((sum, v) => sum + v.totalCost, 0)
      }
    };
  };

  const calculateCostAnalysis = (fuel, expenses, maintenance) => {
    // Monthly cost trends
    const monthlyData = {};
    
    [...fuel, ...expenses, ...maintenance].forEach(item => {
      const month = new Date(item.date).toISOString().slice(0, 7);
      if (!monthlyData[month]) {
        monthlyData[month] = { fuel: 0, expenses: 0, maintenance: 0 };
      }
      
      if (item.liters) { // Fuel log
        monthlyData[month].fuel += item.liters * item.pricePerLiter;
      } else if (item.amount && !item.serviceType) { // Expense log
        monthlyData[month].expenses += item.amount;
      } else if (item.cost) { // Maintenance log
        monthlyData[month].maintenance += item.cost;
      }
    });

    // Cost categories
    const expenseCategories = {};
    expenses.forEach(expense => {
      expenseCategories[expense.category] = (expenseCategories[expense.category] || 0) + expense.amount;
    });

    const maintenanceCategories = {};
    maintenance.forEach(m => {
      maintenanceCategories[m.serviceType] = (maintenanceCategories[m.serviceType] || 0) + m.cost;
    });

    return {
      monthly: Object.keys(monthlyData).sort().map(month => ({
        month,
        ...monthlyData[month],
        total: monthlyData[month].fuel + monthlyData[month].expenses + monthlyData[month].maintenance
      })),
      categories: {
        expenses: Object.keys(expenseCategories).map(category => ({
          category,
          amount: expenseCategories[category]
        })),
        maintenance: Object.keys(maintenanceCategories).map(category => ({
          category,
          amount: maintenanceCategories[category]
        }))
      },
      totals: {
        fuel: fuel.reduce((sum, f) => sum + (f.liters * f.pricePerLiter), 0),
        expenses: expenses.reduce((sum, e) => sum + e.amount, 0),
        maintenance: maintenance.reduce((sum, m) => sum + m.cost, 0)
      }
    };
  };

  const calculateUtilizationMetrics = (vehicles, fuel) => {
    // Calculate utilization based on fuel logs frequency
    const utilizationData = vehicles.map(vehicle => {
      const vehicleFuel = fuel.filter(f => f.vehicleId === vehicle.id);
      const lastFuelDate = vehicleFuel.length > 0 ? 
        Math.max(...vehicleFuel.map(f => new Date(f.date).getTime())) : null;
      
      const daysSinceLastFuel = lastFuelDate ? 
        Math.floor((Date.now() - lastFuelDate) / (1000 * 60 * 60 * 24)) : 999;
      
      const utilizationScore = daysSinceLastFuel <= 7 ? 100 :
                              daysSinceLastFuel <= 14 ? 75 :
                              daysSinceLastFuel <= 30 ? 50 : 25;

      return {
        vehicleId: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        make: vehicle.make,
        model: vehicle.model,
        utilizationScore,
        daysSinceLastFuel,
        status: utilizationScore >= 75 ? 'active' : 
               utilizationScore >= 50 ? 'moderate' : 'low'
      };
    });

    return {
      vehicles: utilizationData,
      summary: {
        highUtilization: utilizationData.filter(v => v.utilizationScore >= 75).length,
        moderateUtilization: utilizationData.filter(v => v.utilizationScore >= 50 && v.utilizationScore < 75).length,
        lowUtilization: utilizationData.filter(v => v.utilizationScore < 50).length,
        averageUtilization: utilizationData.reduce((sum, v) => sum + v.utilizationScore, 0) / utilizationData.length
      }
    };
  };

  const calculateComplianceMetrics = (vehicles, maintenance) => {
    // Calculate compliance based on maintenance schedules
    const complianceData = vehicles.map(vehicle => {
      const vehicleMaintenance = maintenance.filter(m => m.vehicleId === vehicle.id);
      const lastMaintenance = vehicleMaintenance.length > 0 ? 
        Math.max(...vehicleMaintenance.map(m => new Date(m.date).getTime())) : null;
      
      const daysSinceLastMaintenance = lastMaintenance ? 
        Math.floor((Date.now() - lastMaintenance) / (1000 * 60 * 60 * 24)) : 999;
      
      const complianceScore = daysSinceLastMaintenance <= 30 ? 100 :
                             daysSinceLastMaintenance <= 60 ? 75 :
                             daysSinceLastMaintenance <= 90 ? 50 : 25;

      return {
        vehicleId: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        make: vehicle.make,
        model: vehicle.model,
        complianceScore,
        daysSinceLastMaintenance,
        status: complianceScore >= 75 ? 'compliant' : 
               complianceScore >= 50 ? 'warning' : 'overdue'
      };
    });

    return {
      vehicles: complianceData,
      summary: {
        compliant: complianceData.filter(v => v.complianceScore >= 75).length,
        warning: complianceData.filter(v => v.complianceScore >= 50 && v.complianceScore < 75).length,
        overdue: complianceData.filter(v => v.complianceScore < 50).length,
        averageCompliance: complianceData.reduce((sum, v) => sum + v.complianceScore, 0) / complianceData.length
      }
    };
  };

  const generatePredictiveInsights = (fuel, expenses, maintenance) => {
    // Generate business-focused predictions
    const monthlyAvgCost = (fuel.reduce((sum, f) => sum + (f.liters * f.pricePerLiter), 0) +
                           expenses.reduce((sum, e) => sum + e.amount, 0) +
                           maintenance.reduce((sum, m) => sum + m.cost, 0)) / 12;

    return {
      costPredictions: {
        nextMonth: monthlyAvgCost * 1.05, // 5% increase
        nextQuarter: monthlyAvgCost * 3 * 1.08, // 8% increase over quarter
        nextYear: monthlyAvgCost * 12 * 1.12 // 12% increase over year
      },
      maintenanceAlerts: [
        { vehicleId: 'v1', type: 'Engine Service', dueIn: 15, priority: 'high' },
        { vehicleId: 'v2', type: 'Tire Replacement', dueIn: 30, priority: 'medium' },
        { vehicleId: 'v3', type: 'Brake Inspection', dueIn: 45, priority: 'low' }
      ],
      recommendations: [
        'Consider replacing 3 high-maintenance vehicles to reduce costs',
        'Implement preventive maintenance schedule to avoid breakdowns',
        'Optimize routes to improve fuel efficiency across the fleet',
        'Negotiate bulk fuel purchase agreements for cost savings'
      ],
      riskFactors: [
        { factor: 'Aging Fleet', impact: 'High', description: '40% of vehicles are over 5 years old' },
        { factor: 'Maintenance Delays', impact: 'Medium', description: 'Average maintenance delay of 15 days' },
        { factor: 'Fuel Price Volatility', impact: 'Medium', description: 'Fuel costs increased 12% this quarter' }
      ]
    };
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
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Building className="h-6 w-6" />
            Business Intelligence
          </h1>
          <p className="text-gray-600">Fleet management and business analytics</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
            <Crown className="h-3 w-3 mr-1" />
            Business Plan
          </Badge>
          
          <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">1 Month</SelectItem>
              <SelectItem value="3months">3 Months</SelectItem>
              <SelectItem value="6months">6 Months</SelectItem>
              <SelectItem value="1year">1 Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Fleet Size</p>
                <p className="text-2xl font-bold text-gray-900">
                  {fleetData.summary?.totalVehicles || 0}
                </p>
              </div>
              <Car className="h-8 w-8 text-blue-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-green-600">
                {fleetData.summary?.activeVehicles || 0} active
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Operating Cost</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(fleetData.summary?.totalOperatingCost || 0)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-red-500 mr-1" />
              <span className="text-red-600">+8% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Utilization Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(utilizationData.summary?.averageUtilization || 0).toFixed(1)}%
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-green-600">+5% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Compliance Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(complianceData.summary?.averageCompliance || 0).toFixed(1)}%
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-orange-600" />
            </div>
            <div className="mt-2 flex items-center text-sm">
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              <span className="text-red-600">-2% from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Business Intelligence Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
          <TabsTrigger value="utilization">Utilization</TabsTrigger>
          <TabsTrigger value="predictive">Predictive</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fleet Composition */}
            <Card>
              <CardHeader>
                <CardTitle>Fleet Composition by Make</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={fleetData.distribution?.make || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, percentage }) => `${category}: ${percentage.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {(fleetData.distribution?.make || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Monthly Operating Costs */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Operating Costs</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={costAnalysis.monthly || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Area type="monotone" dataKey="fuel" stackId="1" stroke="#8884d8" fill="#8884d8" name="Fuel" />
                    <Area type="monotone" dataKey="maintenance" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Maintenance" />
                    <Area type="monotone" dataKey="expenses" stackId="1" stroke="#ffc658" fill="#ffc658" name="Other" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Fleet Status Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Utilization Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">High Utilization</span>
                  <Badge className="bg-green-100 text-green-800">
                    {utilizationData.summary?.highUtilization || 0}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Moderate Utilization</span>
                  <Badge className="bg-yellow-100 text-yellow-800">
                    {utilizationData.summary?.moderateUtilization || 0}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Low Utilization</span>
                  <Badge className="bg-red-100 text-red-800">
                    {utilizationData.summary?.lowUtilization || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Compliant</span>
                  <Badge className="bg-green-100 text-green-800">
                    {complianceData.summary?.compliant || 0}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Warning</span>
                  <Badge className="bg-yellow-100 text-yellow-800">
                    {complianceData.summary?.warning || 0}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Overdue</span>
                  <Badge className="bg-red-100 text-red-800">
                    {complianceData.summary?.overdue || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fleet Age Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(fleetData.distribution?.age || []).map((age, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{age.category}</span>
                      <span>{age.count} vehicles</span>
                    </div>
                    <Progress value={age.percentage} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performers (Efficiency)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(performanceMetrics.topPerformers?.efficiency || []).map((vehicle, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <p className="font-medium">{vehicle.registrationNumber}</p>
                      <p className="text-sm text-gray-600">{vehicle.make} {vehicle.model}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{vehicle.efficiency.toFixed(1)} km/L</p>
                      <p className="text-sm text-gray-600">{formatCurrency(vehicle.costPerKm)}/km</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Bottom Performers */}
            <Card>
              <CardHeader>
                <CardTitle>Needs Attention (Low Efficiency)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(performanceMetrics.bottomPerformers?.efficiency || []).map((vehicle, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium">{vehicle.registrationNumber}</p>
                      <p className="text-sm text-gray-600">{vehicle.make} {vehicle.model}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-red-600">{vehicle.efficiency.toFixed(1)} km/L</p>
                      <p className="text-sm text-gray-600">{formatCurrency(vehicle.costPerKm)}/km</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Vehicle Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart data={performanceMetrics.vehiclePerformance || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="efficiency" name="Efficiency (km/L)" />
                  <YAxis dataKey="costPerKm" name="Cost per KM" />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value, name) => [
                      name === 'costPerKm' ? formatCurrency(value) : `${value.toFixed(1)} km/L`,
                      name === 'costPerKm' ? 'Cost per KM' : 'Efficiency'
                    ]}
                  />
                  <Scatter name="Vehicles" data={performanceMetrics.vehiclePerformance || []} fill="#8884d8" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Analysis Tab */}
        <TabsContent value="costs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cost Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Cost Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={[
                        { name: 'Fuel', value: costAnalysis.totals?.fuel || 0 },
                        { name: 'Maintenance', value: costAnalysis.totals?.maintenance || 0 },
                        { name: 'Other Expenses', value: costAnalysis.totals?.expenses || 0 }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[0, 1, 2].map((index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Monthly Cost Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Cost Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsLineChart data={costAnalysis.monthly || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} name="Total Cost" />
                    <Line type="monotone" dataKey="fuel" stroke="#82ca9d" strokeWidth={2} name="Fuel" />
                    <Line type="monotone" dataKey="maintenance" stroke="#ffc658" strokeWidth={2} name="Maintenance" />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Utilization Tab */}
        <TabsContent value="utilization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Vehicle Utilization Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(utilizationData.vehicles || []).map((vehicle, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Car className="h-8 w-8 text-gray-400" />
                      <div>
                        <p className="font-medium">{vehicle.registrationNumber}</p>
                        <p className="text-sm text-gray-600">{vehicle.make} {vehicle.model}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Last Activity</p>
                        <p className="font-medium">{vehicle.daysSinceLastFuel} days ago</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Utilization</p>
                        <p className="font-bold">{vehicle.utilizationScore}%</p>
                      </div>
                      <Badge 
                        className={
                          vehicle.status === 'active' ? 'bg-green-100 text-green-800' :
                          vehicle.status === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }
                      >
                        {vehicle.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Predictive Tab */}
        <TabsContent value="predictive" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cost Predictions */}
            <Card>
              <CardHeader>
                <CardTitle>Cost Predictions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="font-medium">Next Month</span>
                  <span className="font-bold text-blue-600">
                    {formatCurrency(predictiveInsights.costPredictions?.nextMonth || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                  <span className="font-medium">Next Quarter</span>
                  <span className="font-bold text-purple-600">
                    {formatCurrency(predictiveInsights.costPredictions?.nextQuarter || 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                  <span className="font-medium">Next Year</span>
                  <span className="font-bold text-orange-600">
                    {formatCurrency(predictiveInsights.costPredictions?.nextYear || 0)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Risk Factors */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Factors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(predictiveInsights.riskFactors || []).map((risk, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                      risk.impact === 'High' ? 'text-red-500' :
                      risk.impact === 'Medium' ? 'text-yellow-500' : 'text-green-500'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium">{risk.factor}</p>
                        <Badge variant={
                          risk.impact === 'High' ? 'destructive' :
                          risk.impact === 'Medium' ? 'secondary' : 'default'
                        }>
                          {risk.impact}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{risk.description}</p>
                    </div>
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
                {(predictiveInsights.recommendations || []).map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <Zap className="h-5 w-5 text-blue-600 mt-0.5" />
                    <p className="text-sm text-gray-700">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default BusinessIntelligence;

