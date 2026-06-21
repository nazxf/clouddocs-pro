import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Trash2, UserPlus, Globe, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { api, toastError } from '@/lib/api'
import { shareSchema, type ShareValues } from '@/schemas'
import { initials } from '@/lib/utils'
import type { DocumentItem, User, DocumentPermission } from '@/types'
import { useDocument, useDocumentMutations } from '@/hooks/useDocuments'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

const PERMISSIONS = ['view', 'download', 'comment', 'edit', 'share', 'delete'] as const

function useOrgMembers(enabled: boolean) {
  return useQuery({
    queryKey: ['org-members'],
    enabled,
    queryFn: async () => (await api.get<{ data: User[] }>('/organization/members')).data.data,
  })
}

export function ShareDialog({
  doc,
  open,
  onOpenChange,
}: {
  doc: DocumentItem
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const qc = useQueryClient()
  const members = useOrgMembers(open)
  // Fetch fresh detail so we see current shares + visibility.
  const detail = useDocument(open ? doc.id : undefined)
  const current = detail.data ?? doc
  const permissions = (current.permissions ?? []).filter((p) => p.permission !== 'owner')

  const { update } = useDocumentMutations()

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['document', doc.id] })
    qc.invalidateQueries({ queryKey: ['documents'] })
  }

  const shareMutation = useMutation({
    mutationFn: (values: ShareValues) => api.post(`/documents/${doc.id}/share`, values),
    onSuccess: () => { toast.success('Document shared'); invalidate() },
    onError: (e) => toastError(e),
  })

  const revokeMutation = useMutation({
    mutationFn: (permissionId: number) => api.delete(`/document-permissions/${permissionId}`),
    onSuccess: () => { toast.success('Access revoked'); invalidate() },
    onError: (e) => toastError(e),
  })

  const {
    handleSubmit, setValue, watch, reset,
    formState: { errors },
  } = useForm<ShareValues>({
    resolver: zodResolver(shareSchema),
    defaultValues: { permission: 'view' },
  })

  const onSubmit = (values: ShareValues) =>
    shareMutation.mutate(values, { onSuccess: () => reset({ permission: 'view', user_id: undefined as never }) })

  const toggleVisibility = () => {
    const next = current.visibility === 'organization' ? 'private' : 'organization'
    update.mutate(
      { id: doc.id, payload: { visibility: next } },
      { onSuccess: () => { toast.success(`Now ${next === 'organization' ? 'visible to organization' : 'private'}`); invalidate() } },
    )
  }

  const availableMembers = members.data ?? []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share "{doc.title}"</DialogTitle>
          <DialogDescription>Give people in your organization access to this document.</DialogDescription>
        </DialogHeader>

        {/* Visibility */}
        <button
          type="button"
          onClick={toggleVisibility}
          disabled={update.isPending}
          className="flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-secondary"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
            {current.visibility === 'organization' ? <Globe className="h-4 w-4 text-accent" /> : <Lock className="h-4 w-4 text-muted-foreground" />}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">
              {current.visibility === 'organization' ? 'Anyone in organization' : 'Restricted'}
            </p>
            <p className="text-xs text-muted-foreground">
              {current.visibility === 'organization'
                ? 'Everyone in your organization can view this document.'
                : 'Only people with explicit access can open it.'}
            </p>
          </div>
          <Badge variant="secondary">Click to {current.visibility === 'organization' ? 'restrict' : 'open up'}</Badge>
        </button>

        {/* Add person */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Label>Add people</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select onValueChange={(v) => setValue('user_id', Number(v), { shouldValidate: true })} value={watch('user_id')?.toString() ?? ''}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder={members.isLoading ? 'Loading…' : 'Select a person'} />
              </SelectTrigger>
              <SelectContent>
                {availableMembers.map((m) => (
                  <SelectItem key={m.id} value={m.id.toString()}>{m.name} · {m.email}</SelectItem>
                ))}
                {availableMembers.length === 0 && !members.isLoading && (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">No other members</div>
                )}
              </SelectContent>
            </Select>
            <Select value={watch('permission')} onValueChange={(v) => setValue('permission', v as ShareValues['permission'])}>
              <SelectTrigger className="w-full sm:w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PERMISSIONS.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button type="submit" disabled={shareMutation.isPending}>
              {shareMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              Share
            </Button>
          </div>
          {errors.user_id && <p className="text-xs text-destructive">{errors.user_id.message}</p>}
        </form>

        <Separator />

        {/* Current access */}
        <div className="space-y-2">
          <p className="text-sm font-medium">People with access</p>
          {detail.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : permissions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Not shared with anyone yet.</p>
          ) : (
            <ul className="max-h-48 space-y-1 overflow-y-auto">
              {permissions.map((p: DocumentPermission) => (
                <li key={p.id} className="flex items-center gap-3 rounded-lg px-1 py-1.5">
                  <Avatar className="h-8 w-8"><AvatarFallback>{initials(p.user?.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.user?.name ?? 'Unknown'}</p>
                    <p className="truncate text-xs text-muted-foreground">{p.user?.email}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">{p.permission}</Badge>
                  <Button
                    variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => revokeMutation.mutate(p.id)}
                    disabled={revokeMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
