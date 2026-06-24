import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Building2, HardDrive, Save, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { api, toastError } from '@/lib/api'
import { formatBytes } from '@/lib/utils'
import { ROLE_LABELS } from '@/lib/permissions'
import { PageHeader, ErrorState, StatCard } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

interface SettingsData {
  organization: { name: string; slug: string; storage_limit: number }
  settings: {
    allowed_extensions: string[]
    max_file_size_kb: number
    default_role: string
    sharing_policy: string
    security_policy: string
  }
}
interface StorageData {
  used: number
  limit: number
  trashed_size: number
  by_type: { type: string; size: number; count: number }[]
  by_user: { user: string; size: number; count: number }[]
  largest_files: { id: number; title: string; type: string; size: number }[]
}

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Organization settings" description="Configure your organization and review storage." />
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general"><Building2 className="h-4 w-4" /> General</TabsTrigger>
          <TabsTrigger value="storage"><HardDrive className="h-4 w-4" /> Storage</TabsTrigger>
        </TabsList>
        <TabsContent value="general"><GeneralTab /></TabsContent>
        <TabsContent value="storage"><StorageTab /></TabsContent>
      </Tabs>
    </div>
  )
}

function GeneralTab() {
  const qc = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: async () => (await api.get<SettingsData>('/admin/settings')).data,
  })
  const [form, setForm] = useState({ name: '', default_role: 'staff', sharing_policy: 'organization', security_policy: 'standard' })

  useEffect(() => {
    if (data) {
      setForm({
        name: data.organization.name,
        default_role: data.settings.default_role,
        sharing_policy: data.settings.sharing_policy,
        security_policy: data.settings.security_policy,
      })
    }
  }, [data])

  const save = useMutation({
    mutationFn: () => api.put('/admin/settings', form),
    onSuccess: () => { toast.success('Settings saved'); qc.invalidateQueries({ queryKey: ['admin', 'settings'] }) },
    onError: (e) => toastError(e),
  })

  if (isLoading) return <Skeleton className="h-80 w-full rounded-lg" />
  if (isError || !data) return <ErrorState message="Could not load settings." onRetry={() => refetch()} />

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Basic information about your organization.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization name</Label>
            <Input id="org-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Default role</Label>
              <Select value={form.default_role} onValueChange={(v) => setForm({ ...form, default_role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['admin', 'manager', 'staff', 'viewer'].map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r as keyof typeof ROLE_LABELS]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sharing policy</Label>
              <Select value={form.sharing_policy} onValueChange={(v) => setForm({ ...form, sharing_policy: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="restricted">Restricted</SelectItem>
                  <SelectItem value="organization">Organization</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Security</Label>
              <Select value={form.security_policy} onValueChange={(v) => setForm({ ...form, security_policy: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="strict">Strict</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Upload limits</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Max file size</span><span className="font-medium">{Math.round(data.settings.max_file_size_kb / 1024)} MB</span></div>
          <div>
            <p className="mb-1.5 text-muted-foreground">Allowed types</p>
            <div className="flex flex-wrap gap-1">
              {data.settings.allowed_extensions.map((e) => <Badge key={e} variant="secondary" className="uppercase">{e}</Badge>)}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StorageTab() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'storage'],
    queryFn: async () => (await api.get<StorageData>('/admin/storage')).data,
  })

  if (isLoading) return <Skeleton className="h-80 w-full rounded-lg" />
  if (isError || !data) return <ErrorState message="Could not load storage data." onRetry={() => refetch()} />

  const pct = Math.min(100, Math.round((data.used / data.limit) * 100))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Used" value={formatBytes(data.used)} hint={`of ${formatBytes(data.limit)}`} icon={HardDrive} accent="primary" />
        <StatCard label="In trash" value={formatBytes(data.trashed_size)} icon={HardDrive} accent="warning" />
        <StatCard label="Available" value={formatBytes(Math.max(0, data.limit - data.used))} icon={HardDrive} accent="success" />
      </div>

      <Card>
        <CardContent className="space-y-2 p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Storage usage</span>
            <span className="text-muted-foreground">{pct}%</span>
          </div>
          <Progress value={pct} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">By file type</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.by_type.map((t) => (
                <li key={t.type} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2"><Badge variant="secondary">{t.type}</Badge><span className="text-muted-foreground">{t.count} files</span></span>
                  <span className="font-medium">{formatBytes(t.size)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Top users</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.by_user.map((u) => (
                <li key={u.user} className="flex items-center justify-between text-sm">
                  <span>{u.user} <span className="text-muted-foreground">· {u.count}</span></span>
                  <span className="font-medium">{formatBytes(u.size)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Largest files</CardTitle></CardHeader>
        <CardContent>
          <ul className="divide-y">
            {data.largest_files.map((f) => (
              <li key={f.id} className="flex items-center justify-between py-2 text-sm">
                <span className="flex items-center gap-2"><Badge variant="secondary">{f.type}</Badge>{f.title}</span>
                <span className="font-medium">{formatBytes(f.size)}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
