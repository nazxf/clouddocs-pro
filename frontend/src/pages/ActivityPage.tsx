import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Activity, Upload, Download, Share2, Trash2, Pencil, RotateCcw, LogIn,
  UserPlus, FileText, Settings, type LucideIcon,
} from 'lucide-react'
import { api } from '@/lib/api'
import type { ActivityLog, Paginated } from '@/types'
import { formatDateTime, initials } from '@/lib/utils'
import { PageHeader, EmptyState, ErrorState, TableSkeleton } from '@/components/shared'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const ICONS: Record<string, LucideIcon> = {
  document_uploaded: Upload,
  document_downloaded: Download,
  document_shared: Share2,
  document_deleted: Trash2,
  document_permanently_deleted: Trash2,
  document_restored: RotateCcw,
  document_renamed: Pencil,
  document_moved: Pencil,
  folder_created: FileText,
  folder_renamed: Pencil,
  folder_deleted: Trash2,
  version_uploaded: FileText,
  version_restored: RotateCcw,
  user_logged_in: LogIn,
  user_registered: UserPlus,
  user_invited: UserPlus,
  user_role_updated: Settings,
  settings_updated: Settings,
}

function iconFor(action: string): LucideIcon {
  return ICONS[action] ?? Activity
}

export default function ActivityPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['activity-logs', page],
    queryFn: async () => (await api.get<Paginated<ActivityLog>>('/activity-logs', { params: { page } })).data,
  })
  const logs = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="space-y-6">
      <PageHeader title="Activity logs" description="A record of actions taken across your organization." />

      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : isError ? (
        <ErrorState message="Could not load activity logs." onRetry={() => refetch()} />
      ) : logs.length === 0 ? (
        <EmptyState icon={Activity} title="No activity yet" description="Actions will be recorded here as your team works." />
      ) : (
        <>
          <Card className={isFetching ? 'opacity-70' : ''}>
            <ul className="divide-y">
              {logs.map((log) => {
                const Icon = iconFor(log.action)
                return (
                  <li key={log.id} className="flex items-center gap-3 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Avatar className="h-7 w-7"><AvatarFallback className="text-[10px]">{initials(log.user?.name)}</AvatarFallback></Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{log.user?.name ?? 'System'}</span>{' '}
                        <span className="text-muted-foreground">{log.action.replace(/_/g, ' ')}</span>
                        {log.document && <> <span className="font-medium">{log.document.title}</span></>}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(log.created_at)}{log.ip_address ? ` · ${log.ip_address}` : ''}</p>
                    </div>
                    <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">{log.action.split('_')[0]}</Badge>
                  </li>
                )
              })}
            </ul>
          </Card>

          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Page {meta.current_page} of {meta.last_page} · {meta.total} entries</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
