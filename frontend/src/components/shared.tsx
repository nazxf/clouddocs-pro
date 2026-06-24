import { type ReactNode } from 'react'
import { Loader2, type LucideIcon, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ROLE_LABELS } from '@/lib/permissions'
import type { Role, Permission } from '@/types'

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
        <Icon className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="text-base font-medium">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function ErrorState({
  message = 'Something went wrong.',
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 py-16 text-center">
      <AlertTriangle className="h-7 w-7 text-destructive" />
      <p className="text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function Pagination({
  meta,
  page,
  onPage,
}: {
  meta?: { current_page: number; last_page: number; total: number }
  page: number
  onPage: (p: number) => void
}) {
  if (!meta || meta.last_page <= 1) return null
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="registry">Page {meta.current_page} of {meta.last_page} · {meta.total} total</p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
        <Button variant="outline" size="sm" disabled={page >= meta.last_page} onClick={() => onPage(page + 1)}>Next</Button>
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-lg" />
      ))}
    </div>
  )
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = 'primary',
}: {
  label: string
  value: ReactNode
  icon: LucideIcon
  hint?: string
  accent?: 'primary' | 'accent' | 'success' | 'warning' | 'danger'
}) {
  const accents: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    accent: 'bg-accent/10 text-accent',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-destructive/10 text-destructive',
  }
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-md', accents[accent])}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="registry">{label}</p>
          <p className="truncate font-display text-2xl font-bold tracking-tight">{value}</p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </CardContent>
    </Card>
  )
}

// Inked stamp per role — border follows the text color (.stamp uses border-current).
const ROLE_INK: Record<Role, string> = {
  super_admin: 'text-primary',
  admin: 'text-accent',
  manager: 'text-success',
  staff: 'text-muted-foreground',
  viewer: 'text-[hsl(var(--warning))]',
}

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant="stamp" className={ROLE_INK[role]}>{ROLE_LABELS[role]}</Badge>
}

export function PermissionBadge({ permission }: { permission: Permission }) {
  return (
    <Badge variant="stamp" className={permission === 'owner' ? 'text-primary' : 'text-muted-foreground'}>
      {permission}
    </Badge>
  )
}
