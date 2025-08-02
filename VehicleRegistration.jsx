import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Car, 
  Calendar, 
  Gauge, 
  Fuel, 
  Save, 
  ArrowLeft,
  ChevronDown,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import dataService from '../../services/dataService.js';

function VehicleRegistration({ onVehicleAdded }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [variants, setVariants] = useState([]);
  
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    variant: '',
    year: new Date().getFullYear(),
    registrationNumber: '',
    color: '',
    purchaseDate: '',
    currentMileage: '',
    fuelType: 'Petrol',
    nickname: ''
  });

  const [errors, setErrors] = useState({});
  const [selectedSpecs, setSelectedSpecs] = useState(null);

  useEffect(() => {
    loadMakes();
  }, []);

  useEffect(() => {
    if (formData.make) {
      loadModels(formData.make);
      setFormData(prev => ({ ...prev, model: '', variant: '' }));
      setModels([]);
      setVariants([]);
    }
  }, [formData.make]);

  useEffect(() => {
    if (formData.make && formData.model) {
      loadVariants(formData.make, formData.model);
      setFormData(prev => ({ ...prev, variant: '' }));
      setVariants([]);
    }
  }, [formData.model]);

  useEffect(() => {
    if (formData.make && formData.model && formData.variant !== '') {
      loadVehicleSpecs(formData.make, formData.model, formData.variant);
    }
  }, [formData.variant]);

  const loadMakes = () => {
    try {
      const carMakes = dataService.getMakes();
      setMakes(carMakes);
    } catch (error) {
      console.error('Error loading makes:', error);
    }
  };

  const loadModels = (makeId) => {
    try {
      const carModels = dataService.getModels(makeId);
      setModels(carModels);
    } catch (error) {
      console.error('Error loading models:', error);
    }
  };

  const loadVariants = (makeId, modelId) => {
    try {
      const carVariants = dataService.getVariants(makeId, modelId);
      setVariants(carVariants);
    } catch (error) {
      console.error('Error loading variants:', error);
    }
  };

  const loadVehicleSpecs = (makeId, modelId, variantId) => {
    try {
      const specs = dataService.getVehicleSpecs(makeId, modelId, variantId);
      setSelectedSpecs(specs);
      
      // Auto-fill fuel type if available
      if (specs && specs.fuelType) {
        setFormData(prev => ({ ...prev, fuelType: specs.fuelType }));
      }
    } catch (error) {
      console.error('Error loading vehicle specs:', error);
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

    if (!formData.make) newErrors.make = 'Please select a make';
    if (!formData.model) newErrors.model = 'Please select a model';
    if (formData.variant === '') newErrors.variant = 'Please select a variant';
    if (!formData.year || formData.year < 1990 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Please enter a valid year';
    }
    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = 'Please enter registration number';
    }
    if (!formData.currentMileage || formData.currentMileage < 0) {
      newErrors.currentMileage = 'Please enter current mileage';
    }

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
      const vehicleData = {
        ...formData,
        specs: selectedSpecs,
        createdAt: new Date().toISOString()
      };

      await dataService.addVehicle(vehicleData);
      
      if (onVehicleAdded) {
        onVehicleAdded();
      }

      // Navigate back to dashboard or vehicle details
      navigate('/');
    } catch (error) {
      console.error('Error adding vehicle:', error);
      // Show error message to user
    } finally {
      setIsLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1989 }, (_, i) => currentYear - i);

  const colors = [
    'White', 'Black', 'Silver', 'Gray', 'Red', 'Blue', 'Green', 
    'Brown', 'Gold', 'Beige', 'Yellow', 'Orange', 'Purple'
  ];

  const fuelTypes = ['Petrol', 'Diesel', 'CNG', 'Hybrid', 'Electric'];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(-1)}
            className="p-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Register Vehicle
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Add your vehicle details for tracking
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Vehicle Selection */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Car className="w-5 h-5 mr-2" />
            Vehicle Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Make Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Make *
              </label>
              <div className="relative">
                <select
                  value={formData.make}
                  onChange={(e) => handleInputChange('make', e.target.value)}
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none ${
                    errors.make ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  <option value="">Select Make</option>
                  {makes.map((make) => (
                    <option key={make.id} value={make.id}>
                      {make.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              {errors.make && <p className="text-red-500 text-sm mt-1">{errors.make}</p>}
            </div>

            {/* Model Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Model *
              </label>
              <div className="relative">
                <select
                  value={formData.model}
                  onChange={(e) => handleInputChange('model', e.target.value)}
                  disabled={!formData.make}
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none ${
                    errors.model ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } ${!formData.make ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <option value="">Select Model</option>
                  {models.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              {errors.model && <p className="text-red-500 text-sm mt-1">{errors.model}</p>}
            </div>

            {/* Variant Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Variant *
              </label>
              <div className="relative">
                <select
                  value={formData.variant}
                  onChange={(e) => handleInputChange('variant', e.target.value)}
                  disabled={!formData.model}
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none ${
                    errors.variant ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } ${!formData.model ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <option value="">Select Variant</option>
                  {variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {variant.name} - {variant.engine}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              {errors.variant && <p className="text-red-500 text-sm mt-1">{errors.variant}</p>}
            </div>

            {/* Year Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Year *
              </label>
              <div className="relative">
                <select
                  value={formData.year}
                  onChange={(e) => handleInputChange('year', parseInt(e.target.value))}
                  className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none ${
                    errors.year ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              {errors.year && <p className="text-red-500 text-sm mt-1">{errors.year}</p>}
            </div>
          </div>

          {/* Vehicle Specifications Display */}
          {selectedSpecs && (
            <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
              <h3 className="font-medium text-emerald-800 dark:text-emerald-200 mb-2 flex items-center">
                <Check className="w-4 h-4 mr-2" />
                Auto-loaded Specifications
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Engine:</span>
                  <span className="ml-1 font-medium">{selectedSpecs.engine}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Transmission:</span>
                  <span className="ml-1 font-medium">{selectedSpecs.transmission}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Fuel:</span>
                  <span className="ml-1 font-medium">{selectedSpecs.fuelType}</span>
                </div>
                {selectedSpecs.price && (
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Price:</span>
                    <span className="ml-1 font-medium">{selectedSpecs.price}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Vehicle Details */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Gauge className="w-5 h-5 mr-2" />
            Vehicle Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Registration Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Registration Number *
              </label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => handleInputChange('registrationNumber', e.target.value.toUpperCase())}
                placeholder="ABC-123"
                className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                  errors.registrationNumber ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.registrationNumber && <p className="text-red-500 text-sm mt-1">{errors.registrationNumber}</p>}
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Color
              </label>
              <div className="relative">
                <select
                  value={formData.color}
                  onChange={(e) => handleInputChange('color', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none"
                >
                  <option value="">Select Color</option>
                  {colors.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Purchase Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Purchase Date
              </label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => handleInputChange('purchaseDate', e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            {/* Current Mileage */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Current Mileage (km) *
              </label>
              <input
                type="number"
                value={formData.currentMileage}
                onChange={(e) => handleInputChange('currentMileage', e.target.value)}
                placeholder="50000"
                min="0"
                className={`w-full p-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
                  errors.currentMileage ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.currentMileage && <p className="text-red-500 text-sm mt-1">{errors.currentMileage}</p>}
            </div>

            {/* Fuel Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fuel Type
              </label>
              <div className="relative">
                <select
                  value={formData.fuelType}
                  onChange={(e) => handleInputChange('fuelType', e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white appearance-none"
                >
                  {fuelTypes.map((fuel) => (
                    <option key={fuel} value={fuel}>
                      {fuel}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Nickname */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nickname (Optional)
              </label>
              <input
                type="text"
                value={formData.nickname}
                onChange={(e) => handleInputChange('nickname', e.target.value)}
                placeholder="My Car"
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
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
              <div className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                Register Vehicle
              </div>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default VehicleRegistration;

