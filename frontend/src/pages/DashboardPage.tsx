import { Link } from 'react-router-dom'
import {
  Files, HardDrive, Upload, Share2, Trash2, Clock, ArrowRight, Activity as ActivityIcon,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area, CartesianGrid,
} from 'recharts'
import { useAuth } from '@/app/auth'
import { useDashboardStats, useDashboardCharts, useRecentDocuments, useRecentActivity } from '@/hooks/useDashboard'
import { formatBytes, formatDate, relativeTime } from '@/lib/utils'
import { fileIcon } from '@/lib/file-utils'
import { canUpload } from '@/lib/permissions'
import { PageHeader, StatCard, EmptyState, ErrorState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'

// Ink & Index palette — prussian, brass, forest, oxblood, steel, sepia, slate.
const PIE_COLORS = ['#15324F', '#C08A2D', '#2F7D5B', '#A23B2E', '#4A82B0', '#7C6F58', '#9AA7B2']

export default function DashboardPage() {
  const { user } = useAuth()
  const stats = useDashboardStats()
  const charts = useDashboardCharts()
  const recentDocs = useRecentDocuments()
  const activity = useRecentActivity()

  const storagePct = stats.data && stats.data.storage_limit > 0
    ? Math.min(100, Math.round((stats.data.storage_used / stats.data.storage_limit) * 100))
    : 0

  return (
    <div className="space-y-6">
      <PageHeader title={`Welcome back, ${user?.name?.split(' ')[0] ?? ''}`} description="Here's what's happening in your workspace.">
        {canUpload(user) && (
          <Button asChild>
            <Link to="/upload"><Upload className="h-4 w-4" /> Upload</Link>
          </Button>
        )}
      </PageHeader>

      {/* Stats */}
      {stats.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
        </div>
      ) : stats.isError ? (
        <ErrorState message="Could not load dashboard stats." onRetry={() => stats.refetch()} />
      ) : stats.data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total documents" value={stats.data.total_documents} icon={Files} accent="primary" />
          <StatCard label="Storage used" value={formatBytes(stats.data.storage_used)} hint={`of ${formatBytes(stats.data.storage_limit)}`} icon={HardDrive} accent="accent" />
          <StatCard label="Uploaded this month" value={stats.data.uploaded_this_month} icon={Upload} accent="success" />
          <StatCard label="Shared documents" value={stats.data.shared_documents} icon={Share2} accent="warning" />
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upload trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upload activity</CardTitle>
          </CardHeader>
          <CardContent>
            {charts.isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : charts.data && charts.data.upload_trend.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={charts.data.upload_trend} margin={{ left: -20, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="up" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C08A2D" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#C08A2D" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} className="fill-muted-foreground" />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} className="fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--background))' }}
                  />
                  <Area type="monotone" dataKey="uploads" stroke="#C08A2D" strokeWidth={2} fill="url(#up)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={ActivityIcon} title="No upload activity yet" className="border-0" />
            )}
          </CardContent>
        </Card>

        {/* File types */}
        <Card>
          <CardHeader>
            <CardTitle>By file type</CardTitle>
          </CardHeader>
          <CardContent>
            {charts.isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : charts.data && charts.data.file_types.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={charts.data.file_types} dataKey="count" nameKey="type" innerRadius={45} outerRadius={75} paddingAngle={2}>
                      {charts.data.file_types.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))', background: 'hsl(var(--background))' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                  {charts.data.file_types.slice(0, 6).map((t, i) => (
                    <div key={t.type} className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="uppercase text-muted-foreground">{t.type}</span>
                      <span className="ml-auto font-medium">{t.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState icon={Files} title="No documents yet" className="border-0" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Storage bar */}
      {stats.data && (
        <Card>
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent/10 text-accent">
                <HardDrive className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Storage</p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(stats.data.storage_used)} of {formatBytes(stats.data.storage_limit)} used
                </p>
              </div>
            </div>
            <div className="flex flex-1 items-center gap-3">
              <Progress value={storagePct} className="flex-1" />
              <span className="text-sm font-medium tabular-nums">{storagePct}%</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent documents */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent documents</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/documents">View all <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentDocs.isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : recentDocs.data && recentDocs.data.length > 0 ? (
              <ul className="divide-y">
                {recentDocs.data.map((doc) => {
                  const { icon: Icon, color } = fileIcon(doc.file_type)
                  return (
                    <li key={doc.id}>
                      <Link to={`/documents/${doc.id}`} className="flex items-center gap-3 py-2.5 transition-colors hover:bg-secondary/50 -mx-2 px-2 rounded-lg">
                        <Icon className={`h-5 w-5 shrink-0 ${color}`} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{doc.title}</p>
                          <p className="registry">DOC-{String(doc.id).padStart(5, '0')} · {formatBytes(doc.file_size)} · {formatDate(doc.updated_at)}</p>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <EmptyState icon={Files} title="No documents yet" className="border-0" />
            )}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : activity.data && activity.data.length > 0 ? (
              <ul className="space-y-3">
                {activity.data.map((log) => (
                  <li key={log.id} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="leading-snug">
                        <span className="font-medium">{log.user?.name ?? 'Someone'}</span>{' '}
                        <span className="text-muted-foreground">{log.action.replace(/_/g, ' ')}</span>
                        {log.document && <> <span className="font-medium">{log.document.title}</span></>}
                      </p>
                      <p className="text-xs text-muted-foreground">{relativeTime(log.created_at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={ActivityIcon} title="No recent activity" className="border-0" />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
