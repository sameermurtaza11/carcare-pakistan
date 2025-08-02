import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Plus, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  Bell,
  MapPin,
  DollarSign,
  FileText,
  Filter,
  Search,
  Edit,
  Trash2,
  Car,
  Settings,
  TrendingUp,
  AlertCircle,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import dataService from '../../services/dataService.js';
import maintenanceSchedule from '../../utils/maintenanceSchedule.js';

function ServiceHistory({ vehicles }) {
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [maintenanceHistory, setMaintenanceHistory] = useState([]);
  const [dueMaintenance, setDueMaintenance] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('reminders'); // reminders, history, schedule

  const [formData, setFormData] = useState({
    vehicleId: '',
    date: new Date().toISOString().split('T')[0],
    serviceType: '',
    description: '',
    odometer: '',
    cost: '',
    location: '',
    mechanic: '',
    nextServiceKm: '',
    nextServiceDate: '',
    notes: '',
    category: 'Engine'
  });

  const [errors, setErrors] = useState({});

  const serviceCategories = [
    'Engine', 'Transmission', 'Brakes', 'Suspension', 'Electrical', 
    'Tires', 'AC/Heating', 'Fuel System', 'Exhaust', 'Body', 'Other'
  ];

  useEffect(() => {
    if (vehicles && vehicles.length > 0) {
      const firstVehicle = vehicles[0];
      setSelectedVehicle(firstVehicle.id);
      setFormData(prev => ({ ...prev, vehicleId: firstVehicle.id }));
      loadMaintenanceData(firstVehicle.id);
    }
  }, [vehicles]);

  useEffect(() => {
    if (selectedVehicle) {
      loadMaintenanceData(selectedVehicle);
    }
  }, [selectedVehicle]);

  const loadMaintenanceData = async (vehicleId) => {
    try {
      const vehicle = vehicles.find(v => v.id === parseInt(vehicleId));
      if (!vehicle) return;

      // Load maintenance history
      const history = await dataService.getMaintenanceLogs(vehicleId);
      setMaintenanceHistory(history);

      // Calculate due maintenance
      const due = maintenanceSchedule.calculateMaintenanceDue(vehicle, history);
      setDueMaintenance(due);

      // Generate notifications
      const notifs = maintenanceSchedule.generateMaintenanceNotifications(due);
      setNotifications(notifs);
    } catch (error) {
      console.error('Error loading maintenance data:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.vehicleId) newErrors.vehicleId = 'Please select a vehicle';
    if (!formData.date) newErrors.date = 'Please enter service date';
    if (!formData.serviceType) newErrors.serviceType = 'Please enter service type';
    if (!formData.description) newErrors.description = 'Please enter description';
    if (!formData.odometer || formData.odometer <= 0) newErrors.odometer = 'Please enter valid odometer reading';
    if (!formData.cost || formData.cost < 0) newErrors.cost = 'Please enter valid cost';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const maintenanceData = {
        ...formData,
        odometer: parseFloat(formData.odometer),
        cost: parseFloat(formData.cost),
        nextServiceKm: formData.nextServiceKm ? parseFloat(formData.nextServiceKm) : null,
        nextServiceDate: formData.nextServiceDate || null
      };

      if (editingRecord) {
        // Update existing record (would need update method in dataService)
        console.log('Update functionality to be implemented');
      } else {
        await dataService.addMaintenanceLog(maintenanceData);
      }

      // Reset form and reload data
      resetForm();
      await loadMaintenanceData(selectedVehicle);
    } catch (error) {
      console.error('Error saving maintenance record:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      vehicleId: selectedVehicle,
      date: new Date().toISOString().split('T')[0],
      serviceType: '',
      description: '',
      odometer: '',
      cost: '',
      location: '',
      mechanic: '',
      nextServiceKm: '',
      nextServiceDate: '',
      notes: '',
      category: 'Engine'
    });
    setShowAddForm(false);
    setEditingRecord(null);
    setErrors({});
  };

  const getSelectedVehicle = () => {
    return vehicles?.find(v => v.id === parseInt(selectedVehicle));
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'overdue': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'urgent': return 'text-red-500 bg-red-50 dark:bg-red-900/10';
      case 'high': return 'text-orange-500 bg-orange-50 dark:bg-orange-900/10';
      case 'medium': return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/10';
      default: return 'text-green-500 bg-green-50 dark:bg-green-900/10';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'high': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'medium': return <Info className="w-4 h-4 text-yellow-500" />;
      default: return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const filteredHistory = maintenanceHistory.filter(record => {
    const matchesCategory = filterCategory === 'all' || record.category === filterCategory;
    const matchesSearch = searchTerm === '' || 
      record.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalMaintenanceCost = maintenanceHistory.reduce((sum, record) => sum + record.cost, 0);
  const averageCostPerService = maintenanceHistory.length > 0 ? totalMaintenanceCost / maintenanceHistory.length : 0;

  if (!vehicles || vehicles.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Service History
        </h1>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Wrench className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No Vehicles Registered
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Please register a vehicle first to start tracking maintenance.
              </p>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                Register Vehicle
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Service History
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track maintenance and get reminders
          </p>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service Record
        </Button>
      </div>

      {/* Vehicle Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <Car className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Select Vehicle:
            </label>
            <select
              value={selectedVehicle}
              onChange={(e) => setSelectedVehicle(e.target.value)}
              className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.year} {vehicle.make} {vehicle.model} - {vehicle.registrationNumber}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      {notifications.length > 0 && (
        <Card className="border-orange-200 dark:border-orange-800">
          <CardHeader>
            <CardTitle className="flex items-center text-orange-600 dark:text-orange-400">
              <Bell className="w-5 h-5 mr-2" />
              Maintenance Alerts ({notifications.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {notifications.slice(0, 3).map((notification, index) => (
                <div key={index} className={`p-3 rounded-lg border ${
                  notification.type === 'overdue' 
                    ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20' 
                    : 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {notification.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {notification.message}
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      Schedule
                    </Button>
                  </div>
                </div>
              ))}
              {notifications.length > 3 && (
                <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                  +{notifications.length - 3} more alerts
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Services</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {maintenanceHistory.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                <Wrench className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Cost</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  PKR {totalMaintenanceCost.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Cost</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  PKR {averageCostPerService.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full">
                <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Due Soon</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {dueMaintenance.filter(item => item.isDueSoon || item.isOverdue).length}
                </p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-full">
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('reminders')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'reminders'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Bell className="w-4 h-4 inline mr-2" />
              Reminders ({dueMaintenance.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              History ({maintenanceHistory.length})
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'schedule'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4 inline mr-2" />
              Schedule
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Tab Content */}
      {activeTab === 'reminders' && (
        <Card>
          <CardHeader>
            <CardTitle>Maintenance Reminders</CardTitle>
          </CardHeader>
          <CardContent>
            {dueMaintenance.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  All maintenance is up to date! Great job keeping your vehicle in good condition.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {dueMaintenance.map((item, index) => (
                  <div key={index} className={`border rounded-lg p-4 ${
                    item.isOverdue 
                      ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                      : item.isDueSoon
                      ? 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          {getPriorityIcon(item.service.priority)}
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {item.service.name}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(item.urgency)}`}>
                            {item.urgency.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {item.service.description}
                        </p>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {item.isOverdue 
                              ? `${Math.abs(item.daysUntilDue)} days overdue`
                              : `Due in ${item.daysUntilDue} days`
                            }
                          </span>
                          {item.kmRemaining && (
                            <span className="flex items-center">
                              <Car className="w-4 h-4 mr-1" />
                              {item.kmRemaining > 0 
                                ? `${item.kmRemaining.toLocaleString()} km remaining`
                                : `${Math.abs(item.kmRemaining).toLocaleString()} km overdue`
                              }
                            </span>
                          )}
                          <span className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-1" />
                            PKR {item.service.cost.min.toLocaleString()} - {item.service.cost.max.toLocaleString()}
                          </span>
                        </div>
                        
                        {item.service.pakistaniTips && (
                          <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-sm text-blue-700 dark:text-blue-300">
                            💡 {item.service.pakistaniTips}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          Schedule
                        </Button>
                        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                          Mark Done
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'history' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Service History</CardTitle>
              <div className="flex space-x-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">All Categories</option>
                  {serviceCategories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredHistory.length === 0 ? (
              <div className="text-center py-8">
                <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  {maintenanceHistory.length === 0 
                    ? "No service records found. Add your first service record to start tracking."
                    : "No services match your search criteria."
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredHistory.map((record, index) => (
                  <div key={record.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">
                            {record.category}
                          </span>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {record.serviceType}
                          </h3>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(record.date).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {record.description}
                        </p>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center">
                            <Car className="w-4 h-4 mr-1" />
                            {record.odometer.toLocaleString()} km
                          </span>
                          <span className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-1" />
                            PKR {record.cost.toLocaleString()}
                          </span>
                          {record.location && (
                            <span className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {record.location}
                            </span>
                          )}
                        </div>
                        
                        {record.notes && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                            📝 {record.notes}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'schedule' && (
        <Card>
          <CardHeader>
            <CardTitle>Maintenance Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(() => {
                const vehicle = getSelectedVehicle();
                if (!vehicle) return null;
                
                const schedule = maintenanceSchedule.getMaintenanceSchedule(vehicle.make, vehicle.model, vehicle.fuelType);
                
                return Object.keys(schedule).map(serviceKey => {
                  const service = schedule[serviceKey];
                  const dueItem = dueMaintenance.find(item => item.serviceKey === serviceKey);
                  
                  return (
                    <div key={serviceKey} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            {getPriorityIcon(service.priority)}
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {service.name}
                            </h3>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-xs font-medium">
                              {service.category}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {service.description}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                            {service.intervalKm && (
                              <span>Every {service.intervalKm.toLocaleString()} km</span>
                            )}
                            {service.intervalMonths && (
                              <span>Every {service.intervalMonths} months</span>
                            )}
                            <span>PKR {service.cost.min.toLocaleString()} - {service.cost.max.toLocaleString()}</span>
                          </div>
                          
                          {dueItem && (
                            <div className="mt-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(dueItem.urgency)}`}>
                                {dueItem.isOverdue 
                                  ? `${Math.abs(dueItem.daysUntilDue)} days overdue`
                                  : dueItem.isDueSoon
                                  ? `Due in ${dueItem.daysUntilDue} days`
                                  : `Due in ${dueItem.daysUntilDue} days`
                                }
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <Button size="sm" variant="outline">
                          Set Reminder
                        </Button>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Service Record Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingRecord ? 'Edit Service Record' : 'Add Service Record'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Service Date *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.date ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    {serviceCategories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Service Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Service Type *
                </label>
                <input
                  type="text"
                  value={formData.serviceType}
                  onChange={(e) => handleInputChange('serviceType', e.target.value)}
                  placeholder="e.g., Engine Oil Change, Brake Service"
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.serviceType ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.serviceType && <p className="text-red-500 text-sm mt-1">{errors.serviceType}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Detailed description of the service performed"
                  rows={3}
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Odometer */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Odometer Reading (km) *
                  </label>
                  <input
                    type="number"
                    value={formData.odometer}
                    onChange={(e) => handleInputChange('odometer', e.target.value)}
                    placeholder="45000"
                    className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.odometer ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors.odometer && <p className="text-red-500 text-sm mt-1">{errors.odometer}</p>}
                </div>

                {/* Cost */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Cost (PKR) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => handleInputChange('cost', e.target.value)}
                    placeholder="5000"
                    className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                      errors.cost ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {errors.cost && <p className="text-red-500 text-sm mt-1">{errors.cost}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Service Location
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Workshop name or location"
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Mechanic */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mechanic/Technician
                  </label>
                  <input
                    type="text"
                    value={formData.mechanic}
                    onChange={(e) => handleInputChange('mechanic', e.target.value)}
                    placeholder="Mechanic name"
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Next Service KM */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Next Service at (km)
                  </label>
                  <input
                    type="number"
                    value={formData.nextServiceKm}
                    onChange={(e) => handleInputChange('nextServiceKm', e.target.value)}
                    placeholder="50000"
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Next Service Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Next Service Date
                  </label>
                  <input
                    type="date"
                    value={formData.nextServiceDate}
                    onChange={(e) => handleInputChange('nextServiceDate', e.target.value)}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Additional Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Any additional notes about the service"
                  rows={3}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* Buttons */}
              <div className="flex space-x-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Saving...
                    </div>
                  ) : (
                    'Save Service Record'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ServiceHistory;

