import { Mail, Building2, ShieldCheck, Calendar } from 'lucide-react'
import { useAuth } from '@/app/auth'
import { formatDate, initials } from '@/lib/utils'
import { ROLE_LABELS } from '@/lib/permissions'
import { PageHeader, RoleBadge } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

export default function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null

  const rows = [
    { icon: Mail, label: 'Email', value: user.email },
    { icon: Building2, label: 'Organization', value: user.organization?.name ?? '—' },
    { icon: ShieldCheck, label: 'Role', value: ROLE_LABELS[user.role] },
    { icon: Calendar, label: 'Member since', value: formatDate(user.created_at) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Your account information." />

      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
          <Avatar className="h-20 w-20 text-xl">
            {user.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name} />}
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-display text-xl font-bold">{user.name}</h2>
            <p className="text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex items-center justify-center gap-2 sm:justify-start">
              <RoleBadge role={user.role} />
              <Badge variant="stamp" className={user.status === 'active' ? 'text-success' : 'text-muted-foreground'}>{user.status}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Account details</CardTitle></CardHeader>
        <CardContent>
          <dl className="divide-y">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center gap-3 py-3">
                <r.icon className="h-4 w-4 text-muted-foreground" />
                <dt className="registry w-40">{r.label}</dt>
                <dd className="text-sm font-medium">{r.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
