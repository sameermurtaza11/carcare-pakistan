import { useState } from 'react'
import { Car, Edit, Camera, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'

function VehicleDetails() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Vehicle Details
        </h1>
        <Button variant="outline" size="sm">
          <Edit className="w-4 h-4 mr-2" />
          Edit
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Car className="w-12 h-12 text-emerald-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              2020 Toyota Corolla GLi
            </h2>
            <p className="text-gray-600 dark:text-gray-400">ABC-123</p>
            <Button variant="ghost" size="sm" className="mt-2">
              <Camera className="w-4 h-4 mr-2" />
              Add Photo
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="text-center py-12">
        <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Vehicle Details Coming Soon
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          This page will show detailed vehicle information, specifications, and maintenance history.
        </p>
      </div>
    </div>
  )
}

export default VehicleDetails

