import { useNavigate } from 'react-router-dom'
import { Moon, Sun, Monitor, LogOut } from 'lucide-react'
import { useTheme } from '@/app/theme'
import { useAuth } from '@/app/auth'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { logout } = useAuth()
  const navigate = useNavigate()

  const options = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your preferences." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Choose how CloudDocs looks to you.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid max-w-md grid-cols-2 gap-3">
            {options.map((o) => (
              <button
                key={o.value}
                onClick={() => setTheme(o.value)}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-xl border-2 p-5 transition-colors',
                  theme === o.value ? 'border-primary bg-primary/5' : 'hover:bg-secondary',
                )}
              >
                <o.icon className="h-6 w-6" />
                <span className="text-sm font-medium">{o.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Session</CardTitle>
          <CardDescription>Sign out of your account on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={async () => { await logout(); navigate('/login') }}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </CardContent>
      </Card>

      <p className="px-1 text-xs text-muted-foreground">
        <Monitor className="mr-1 inline h-3 w-3" /> Preferences are stored locally in your browser.
      </p>
    </div>
  )
}
