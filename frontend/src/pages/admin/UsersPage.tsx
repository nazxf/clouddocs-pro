import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Users, UserPlus, MoreHorizontal, ShieldCheck, Ban, Trash2, Copy, Search,
} from 'lucide-react'
import { toast } from 'sonner'
import { useUsers, useUserMutations } from '@/hooks/useUsers'
import { inviteSchema, type InviteValues } from '@/schemas'
import { api, apiError, toastError } from '@/lib/api'
import { initials } from '@/lib/utils'
import { ROLE_LABELS } from '@/lib/permissions'
import { useAuth } from '@/app/auth'
import type { Role, User } from '@/types'
import { PageHeader, EmptyState, ErrorState, TableSkeleton, RoleBadge, Pagination } from '@/components/shared'
import { ConfirmDelete } from '@/components/document-list'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'

const ROLES: Role[] = ['admin', 'manager', 'staff', 'viewer']

export default function UsersPage() {
  const { user: me } = useAuth()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [page, setPage] = useState(1)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [deleting, setDeleting] = useState<User | null>(null)
  useEffect(() => setPage(1), [search, role])
  const { data, isLoading, isError, refetch } = useUsers({
    search: search || undefined,
    role: role === 'all' ? undefined : role,
    page,
  })
  const { updateRole, disable, remove } = useUserMutations()
  const users = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Manage who has access to your organization.">
        <Button onClick={() => setInviteOpen(true)}><UserPlus className="h-4 w-4" /> Invite user</Button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState message="Could not load users." onRetry={() => refetch()} />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try a different search or invite someone new." />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead className="hidden sm:table-cell">Role</TableHead>
                <TableHead className="hidden md:table-cell">Status</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const isSelf = u.id === me?.id
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9"><AvatarFallback>{initials(u.name)}</AvatarFallback></Avatar>
                        <div className="min-w-0">
                          <p className="font-medium">{u.name} {isSelf && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          {/* ponytail: role/status columns hide on mobile — show them inline here */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:hidden">
                            <RoleBadge role={u.role} />
                            <Badge variant="stamp" className={u.status === 'active' ? 'text-success' : u.status === 'invited' ? 'text-[hsl(var(--warning))]' : 'text-muted-foreground'}>{u.status}</Badge>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell"><RoleBadge role={u.role} /></TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="stamp" className={u.status === 'active' ? 'text-success' : u.status === 'invited' ? 'text-[hsl(var(--warning))]' : 'text-muted-foreground'}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {!isSelf && u.role !== 'super_admin' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Change role</DropdownMenuLabel>
                            <DropdownMenuRadioGroup
                              value={u.role}
                              onValueChange={(v) => updateRole.mutate({ id: u.id, role: v as Role }, {
                                onSuccess: () => toast.success('Role updated'),
                                onError: (e) => toastError(e),
                              })}
                            >
                              {ROLES.map((r) => <DropdownMenuRadioItem key={r} value={r}>{ROLE_LABELS[r]}</DropdownMenuRadioItem>)}
                            </DropdownMenuRadioGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => disable.mutate(u.id, { onSuccess: () => toast.success('Status updated'), onError: (e) => toastError(e) })}>
                              <Ban className="mr-2 h-4 w-4" /> {u.status === 'disabled' ? 'Enable' : 'Disable'}
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleting(u)}>
                              <Trash2 className="mr-2 h-4 w-4" /> Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {!isLoading && !isError && users.length > 0 && (
        <Pagination meta={data?.meta} page={page} onPage={setPage} />
      )}

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <ConfirmDelete
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Remove user?"
        description={`${deleting?.name} will lose access to the organization. This cannot be undone.`}
        confirmLabel="Remove user"
        onConfirm={() => deleting && remove.mutate(deleting.id, {
          onSuccess: () => { toast.success('User removed'); setDeleting(null) },
          onError: (e) => toastError(e),
        })}
      />
    </div>
  )
}

function InviteDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'staff' },
  })

  const submit = async (values: InviteValues) => {
    try {
      const { data } = await api.post('/admin/users/invite', values)
      setInviteUrl(data.invite_url ?? null)
      toast.success('Invitation created')
    } catch (e) {
      toast.error(apiError(e))
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { reset(); setInviteUrl(null) } }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a user</DialogTitle>
          <DialogDescription>They'll receive a link to join your organization.</DialogDescription>
        </DialogHeader>
        {inviteUrl ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Share this invite link:</p>
            <div className="flex gap-2">
              <Input readOnly value={inviteUrl} className="font-mono text-xs" />
              <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(inviteUrl); toast.success('Copied') }}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="colleague@company.com" {...register('email')} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={watch('role')} onValueChange={(v) => setValue('role', v as InviteValues['role'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Send invite</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
