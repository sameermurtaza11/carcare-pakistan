import { useState, useEffect } from 'react'
import { 
  Car, 
  Fuel, 
  Wrench, 
  AlertTriangle, 
  TrendingUp, 
  Calendar,
  MapPin,
  DollarSign,
  Plus,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

function Dashboard() {
  const [currentVehicle, setCurrentVehicle] = useState(null)
  const [upcomingReminders, setUpcomingReminders] = useState([])
  const [recentActivity, setRecentActivity] = useState([])
  const [fuelEfficiency, setFuelEfficiency] = useState(null)

  // Mock data - will be replaced with real data from IndexedDB/Firebase
  useEffect(() => {
    // Simulate loading user's vehicle data
    setCurrentVehicle({
      id: '1',
      make: 'Toyota',
      model: 'Corolla',
      variant: 'GLi',
      year: 2020,
      currentMileage: 45000,
      registrationNumber: 'ABC-123',
      photo: null
    })

    setUpcomingReminders([
      {
        id: '1',
        type: 'Oil Change',
        dueDate: '2025-02-15',
        dueMileage: 50000,
        priority: 'high',
        estimatedCost: 3500
      },
      {
        id: '2',
        type: 'Air Filter',
        dueDate: '2025-03-01',
        dueMileage: 52000,
        priority: 'medium',
        estimatedCost: 1200
      },
      {
        id: '3',
        type: 'Registration Renewal',
        dueDate: '2025-02-28',
        dueMileage: null,
        priority: 'high',
        estimatedCost: 2500
      }
    ])

    setRecentActivity([
      {
        id: '1',
        type: 'fuel',
        description: 'Added 40L fuel at PSO Station',
        amount: 4800,
        date: '2025-01-28',
        mileage: 44950
      },
      {
        id: '2',
        type: 'service',
        description: 'Tire rotation and alignment',
        amount: 2500,
        date: '2025-01-25',
        mileage: 44900
      }
    ])

    setFuelEfficiency({
      current: 12.5,
      expected: 13.2,
      trend: 'down',
      lastCalculated: '2025-01-28'
    })
  }, [])

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'destructive'
      case 'medium': return 'default'
      case 'low': return 'secondary'
      default: return 'default'
    }
  }

  const formatCurrency = (amount) => {
    return `PKR ${amount.toLocaleString()}`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short'
    })
  }

  const getDaysUntilDue = (dueDate) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (!currentVehicle) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <Car className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Welcome to CarCare Pakistan
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Register your vehicle to start tracking maintenance and expenses
          </p>
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-4 h-4 mr-2" />
            Register Vehicle
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Current Vehicle Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">My Vehicle</CardTitle>
            <Button variant="ghost" size="sm">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg flex items-center justify-center">
              <Car className="w-8 h-8 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {currentVehicle.year} {currentVehicle.make} {currentVehicle.model}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {currentVehicle.variant} • {currentVehicle.registrationNumber}
              </p>
              <div className="flex items-center mt-1 text-sm text-gray-500">
                <MapPin className="w-3 h-3 mr-1" />
                {currentVehicle.currentMileage.toLocaleString()} km
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Fuel className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Fuel Efficiency
                </p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {fuelEfficiency?.current}
                  </p>
                  <span className="text-sm text-gray-500 ml-1">km/L</span>
                  {fuelEfficiency?.trend === 'down' && (
                    <TrendingUp className="w-4 h-4 text-red-500 ml-2 rotate-180" />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  This Month
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(12500)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reminders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Upcoming Maintenance</CardTitle>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingReminders.slice(0, 3).map((reminder) => {
            const daysUntil = getDaysUntilDue(reminder.dueDate)
            const isOverdue = daysUntil < 0
            const isUrgent = daysUntil <= 7 && daysUntil >= 0
            
            return (
              <div key={reminder.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    isOverdue ? 'bg-red-100 dark:bg-red-900/20' :
                    isUrgent ? 'bg-orange-100 dark:bg-orange-900/20' :
                    'bg-blue-100 dark:bg-blue-900/20'
                  }`}>
                    {reminder.type === 'Oil Change' ? (
                      <Wrench className={`w-5 h-5 ${
                        isOverdue ? 'text-red-600' :
                        isUrgent ? 'text-orange-600' :
                        'text-blue-600'
                      }`} />
                    ) : reminder.type === 'Registration Renewal' ? (
                      <Calendar className={`w-5 h-5 ${
                        isOverdue ? 'text-red-600' :
                        isUrgent ? 'text-orange-600' :
                        'text-blue-600'
                      }`} />
                    ) : (
                      <AlertTriangle className={`w-5 h-5 ${
                        isOverdue ? 'text-red-600' :
                        isUrgent ? 'text-orange-600' :
                        'text-blue-600'
                      }`} />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {reminder.type}
                    </p>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>{formatDate(reminder.dueDate)}</span>
                      {reminder.dueMileage && (
                        <>
                          <span>•</span>
                          <span>{reminder.dueMileage.toLocaleString()} km</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={getPriorityColor(reminder.priority)} className="mb-1">
                    {isOverdue ? 'Overdue' : 
                     isUrgent ? 'Due Soon' : 
                     `${daysUntil} days`}
                  </Badge>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {formatCurrency(reminder.estimatedCost)}
                  </p>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  activity.type === 'fuel' ? 'bg-blue-100 dark:bg-blue-900/20' : 'bg-green-100 dark:bg-green-900/20'
                }`}>
                  {activity.type === 'fuel' ? (
                    <Fuel className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Wrench className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {activity.description}
                  </p>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>{formatDate(activity.date)}</span>
                    <span>•</span>
                    <span>{activity.mileage.toLocaleString()} km</span>
                  </div>
                </div>
              </div>
              <p className="font-semibold text-gray-900 dark:text-white">
                {formatCurrency(activity.amount)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Button className="h-16 bg-blue-600 hover:bg-blue-700">
          <div className="flex flex-col items-center">
            <Fuel className="w-6 h-6 mb-1" />
            <span className="text-sm">Add Fuel</span>
          </div>
        </Button>
        <Button variant="outline" className="h-16">
          <div className="flex flex-col items-center">
            <Wrench className="w-6 h-6 mb-1" />
            <span className="text-sm">Log Service</span>
          </div>
        </Button>
      </div>
    </div>
  )
}

export default Dashboard

