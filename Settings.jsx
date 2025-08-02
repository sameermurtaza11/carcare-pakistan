import { Settings as SettingsIcon, User, Bell, Moon, Globe, Shield, HelpCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'

function Settings() {
  const settingsGroups = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Profile', description: 'Manage your account details' },
        { icon: Bell, label: 'Notifications', description: 'Configure reminder settings' },
      ]
    },
    {
      title: 'Preferences',
      items: [
        { icon: Moon, label: 'Dark Mode', description: 'Toggle dark/light theme' },
        { icon: Globe, label: 'Language', description: 'English / اردو' },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: Shield, label: 'Privacy Policy', description: 'View privacy policy' },
        { icon: HelpCircle, label: 'Help & Support', description: 'Get help and support' },
      ]
    }
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Settings
      </h1>

      {settingsGroups.map((group, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle className="text-lg">{group.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {group.items.map((item, itemIndex) => {
              const Icon = item.icon
              return (
                <Button
                  key={itemIndex}
                  variant="ghost"
                  className="w-full justify-start h-auto p-4"
                >
                  <Icon className="w-5 h-5 mr-3 text-gray-600" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.label}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </Button>
              )
            })}
          </CardContent>
        </Card>
      ))}

      <div className="text-center py-8">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          CarCare Pakistan v1.0.0
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          Made with ❤️ for Pakistani car owners
        </p>
      </div>
    </div>
  )
}

export default Settings

