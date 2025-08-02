import React, { useState, useEffect } from 'react';
import { 
  Fuel, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Calculator, 
  Calendar,
  MapPin,
  DollarSign,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Edit,
  Trash2,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import dataService from '../../services/dataService.js';

function FuelLog({ vehicles }) {
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [efficiencyData, setEfficiencyData] = useState(null);
  const [filterPeriod, setFilterPeriod] = useState('all');

  const [formData, setFormData] = useState({
    vehicleId: '',
    date: new Date().toISOString().split('T')[0],
    odometer: '',
    liters: '',
    pricePerLiter: '',
    totalCost: '',
    fuelStation: '',
    location: '',
    fuelType: 'Petrol',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (vehicles && vehicles.length > 0) {
      const firstVehicle = vehicles[0];
      setSelectedVehicle(firstVehicle.id);
      setFormData(prev => ({ ...prev, vehicleId: firstVehicle.id }));
      loadFuelLogs(firstVehicle.id);
    }
  }, [vehicles]);

  useEffect(() => {
    if (selectedVehicle) {
      loadFuelLogs(selectedVehicle);
      calculateEfficiency(selectedVehicle);
    }
  }, [selectedVehicle]);

  const loadFuelLogs = async (vehicleId) => {
    try {
      const logs = await dataService.getFuelLogs(vehicleId);
      setFuelLogs(logs);
    } catch (error) {
      console.error('Error loading fuel logs:', error);
    }
  };

  const calculateEfficiency = async (vehicleId) => {
    try {
      const efficiency = await dataService.getFuelEfficiency(vehicleId);
      setEfficiencyData(efficiency);
    } catch (error) {
      console.error('Error calculating efficiency:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-calculate total cost when liters or price per liter changes
    if (field === 'liters' || field === 'pricePerLiter') {
      const liters = field === 'liters' ? parseFloat(value) || 0 : parseFloat(formData.liters) || 0;
      const pricePerLiter = field === 'pricePerLiter' ? parseFloat(value) || 0 : parseFloat(formData.pricePerLiter) || 0;
      const totalCost = liters * pricePerLiter;
      setFormData(prev => ({ ...prev, totalCost: totalCost.toFixed(2) }));
    }

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.vehicleId) newErrors.vehicleId = 'Please select a vehicle';
    if (!formData.date) newErrors.date = 'Please enter date';
    if (!formData.odometer || formData.odometer <= 0) newErrors.odometer = 'Please enter valid odometer reading';
    if (!formData.liters || formData.liters <= 0) newErrors.liters = 'Please enter valid fuel amount';
    if (!formData.pricePerLiter || formData.pricePerLiter <= 0) newErrors.pricePerLiter = 'Please enter valid price per liter';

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
      const logData = {
        ...formData,
        odometer: parseFloat(formData.odometer),
        liters: parseFloat(formData.liters),
        pricePerLiter: parseFloat(formData.pricePerLiter),
        totalCost: parseFloat(formData.totalCost),
        date: formData.date
      };

      if (editingLog) {
        // Update existing log (would need update method in dataService)
        console.log('Update functionality to be implemented');
      } else {
        await dataService.addFuelLog(logData);
      }

      // Reset form and reload data
      resetForm();
      await loadFuelLogs(selectedVehicle);
      await calculateEfficiency(selectedVehicle);
    } catch (error) {
      console.error('Error saving fuel log:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      vehicleId: selectedVehicle,
      date: new Date().toISOString().split('T')[0],
      odometer: '',
      liters: '',
      pricePerLiter: '',
      totalCost: '',
      fuelStation: '',
      location: '',
      fuelType: 'Petrol',
      notes: ''
    });
    setShowAddForm(false);
    setEditingLog(null);
    setErrors({});
  };

  const getEfficiencyStatus = (currentEfficiency, expectedEfficiency) => {
    if (!currentEfficiency || !expectedEfficiency) return 'unknown';
    const difference = ((currentEfficiency - expectedEfficiency) / expectedEfficiency) * 100;
    if (difference >= 5) return 'excellent';
    if (difference >= -5) return 'good';
    if (difference >= -15) return 'average';
    return 'poor';
  };

  const getSelectedVehicle = () => {
    return vehicles?.find(v => v.id === parseInt(selectedVehicle));
  };

  const filteredLogs = fuelLogs.filter(log => {
    if (filterPeriod === 'all') return true;
    const logDate = new Date(log.date);
    const now = new Date();
    
    switch (filterPeriod) {
      case 'week':
        return logDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return logDate >= new Date(now.getFullYear(), now.getMonth(), 1);
      case 'year':
        return logDate >= new Date(now.getFullYear(), 0, 1);
      default:
        return true;
    }
  });

  const totalFuelCost = filteredLogs.reduce((sum, log) => sum + log.totalCost, 0);
  const totalLiters = filteredLogs.reduce((sum, log) => sum + log.liters, 0);
  const averagePrice = totalLiters > 0 ? totalFuelCost / totalLiters : 0;

  if (!vehicles || vehicles.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Fuel Log
        </h1>
        
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Fuel className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No Vehicles Registered
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Please register a vehicle first to start tracking fuel consumption.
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
            Fuel Log
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track fuel consumption and efficiency
          </p>
        </div>
        <Button 
          onClick={() => setShowAddForm(true)}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Fuel Log
        </Button>
      </div>

      {/* Vehicle Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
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

      {/* Efficiency Summary */}
      {efficiencyData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Average Efficiency</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {efficiencyData.averageEfficiency.toFixed(1)} km/L
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                  <Calculator className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Distance</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {efficiencyData.totalDistance.toLocaleString()} km
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                  <MapPin className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Fuel</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {efficiencyData.totalFuel.toFixed(1)} L
                  </p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-full">
                  <Fuel className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Cost Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Cost ({filterPeriod === 'all' ? 'All Time' : filterPeriod})
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  PKR {totalFuelCost.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-full">
                <DollarSign className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Average Price/L</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  PKR {averagePrice.toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full">
                <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Fuel</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {totalLiters.toFixed(1)} L
                </p>
              </div>
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/20 rounded-full">
                <Fuel className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Filter Period:
            </label>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Time</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Fuel Logs List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Fuel Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8">
              <Fuel className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                No fuel logs found. Add your first fuel log to start tracking.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLogs.map((log, index) => (
                <div key={log.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(log.date).toLocaleDateString()}
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {log.odometer.toLocaleString()} km
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {log.liters}L
                        </span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          PKR {log.totalCost.toLocaleString()}
                        </span>
                      </div>
                      
                      {log.fuelStation && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {log.fuelStation} {log.location && `• ${log.location}`}
                        </p>
                      )}
                      
                      {log.notes && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {log.notes}
                        </p>
                      )}
                      
                      {/* Calculate efficiency for this fill-up */}
                      {index < filteredLogs.length - 1 && (
                        <div className="mt-2">
                          {(() => {
                            const nextLog = filteredLogs[index + 1];
                            const distance = log.odometer - nextLog.odometer;
                            const efficiency = distance / log.liters;
                            
                            if (distance > 0) {
                              return (
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Efficiency: {efficiency.toFixed(1)} km/L
                                  </span>
                                  {efficiency >= 12 ? (
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  ) : efficiency >= 8 ? (
                                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                  ) : (
                                    <AlertTriangle className="w-4 h-4 text-red-500" />
                                  )}
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>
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

      {/* Add/Edit Fuel Log Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingLog ? 'Edit Fuel Log' : 'Add Fuel Log'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date *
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

              {/* Fuel Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fuel Amount (Liters) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.liters}
                  onChange={(e) => handleInputChange('liters', e.target.value)}
                  placeholder="40.5"
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.liters ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.liters && <p className="text-red-500 text-sm mt-1">{errors.liters}</p>}
              </div>

              {/* Price per Liter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Price per Liter (PKR) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.pricePerLiter}
                  onChange={(e) => handleInputChange('pricePerLiter', e.target.value)}
                  placeholder="280.50"
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                    errors.pricePerLiter ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {errors.pricePerLiter && <p className="text-red-500 text-sm mt-1">{errors.pricePerLiter}</p>}
              </div>

              {/* Total Cost (Auto-calculated) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Total Cost (PKR)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.totalCost}
                  readOnly
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-white"
                />
              </div>

              {/* Fuel Station */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fuel Station
                </label>
                <input
                  type="text"
                  value={formData.fuelStation}
                  onChange={(e) => handleInputChange('fuelStation', e.target.value)}
                  placeholder="PSO, Shell, Total, etc."
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="City, Area"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* Fuel Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fuel Type
                </label>
                <select
                  value={formData.fuelType}
                  onChange={(e) => handleInputChange('fuelType', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="CNG">CNG</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Any additional notes..."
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
                    'Save Fuel Log'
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

export default FuelLog;

