import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Folder, FolderPlus, MoreHorizontal, Pencil, Trash2, FolderTree } from 'lucide-react'
import { toast } from 'sonner'
import { useFolders, useFolderMutations } from '@/hooks/useFolders'
import { createFolderSchema, type CreateFolderValues } from '@/schemas'
import { toastError } from '@/lib/api'
import type { Folder as FolderType } from '@/types'
import { PageHeader, EmptyState, ErrorState } from '@/components/shared'
import { ConfirmDelete } from '@/components/document-list'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'

export default function FoldersPage() {
  const navigate = useNavigate()
  const { data: folders, isLoading, isError, refetch } = useFolders()
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<FolderType | null>(null)
  const [deleting, setDeleting] = useState<FolderType | null>(null)
  const { create, rename, remove } = useFolderMutations()

  return (
    <div className="space-y-6">
      <PageHeader title="Folders" description="Organize documents into folders.">
        <Button onClick={() => setCreateOpen(true)}><FolderPlus className="h-4 w-4" /> New folder</Button>
      </PageHeader>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : isError ? (
        <ErrorState message="Could not load folders." onRetry={() => refetch()} />
      ) : !folders || folders.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No folders yet"
          description="Create your first folder to organize documents."
          action={<Button onClick={() => setCreateOpen(true)}><FolderPlus className="h-4 w-4" /> New folder</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {folders.map((f) => (
            <Card key={f.id} className="group relative transition-shadow hover:shadow-md">
              <CardContent className="p-4">
                <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditing(f)}><Pencil className="mr-2 h-4 w-4" /> Rename</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setDeleting(f)}>
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <button onClick={() => navigate(`/documents?folder_id=${f.id}`)} className="flex w-full flex-col items-start text-left">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Folder className="h-6 w-6" />
                  </div>
                  <p className="mt-3 truncate font-medium">{f.name}</p>
                  <p className="text-xs text-muted-foreground">{f.documents_count ?? 0} document{f.documents_count === 1 ? '' : 's'}</p>
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FolderDialog
        open={createOpen || !!editing}
        onOpenChange={(o) => { if (!o) { setCreateOpen(false); setEditing(null) } }}
        folder={editing}
        onSubmit={(values) => {
          if (editing) {
            rename.mutate({ id: editing.id, name: values.name }, {
              onSuccess: () => { toast.success('Folder renamed'); setEditing(null) },
              onError: (e) => toastError(e),
            })
          } else {
            create.mutate({ name: values.name }, {
              onSuccess: () => { toast.success('Folder created'); setCreateOpen(false) },
              onError: (e) => toastError(e),
            })
          }
        }}
        pending={create.isPending || rename.isPending}
      />

      <ConfirmDelete
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete folder?"
        description={`"${deleting?.name}" will be deleted. Documents inside won't be deleted but will be moved out of the folder.`}
        confirmLabel="Delete folder"
        onConfirm={() => deleting && remove.mutate(deleting.id, {
          onSuccess: () => { toast.success('Folder deleted'); setDeleting(null) },
          onError: (e) => toastError(e),
        })}
      />
    </div>
  )
}

function FolderDialog({
  open, onOpenChange, folder, onSubmit, pending,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  folder: FolderType | null
  onSubmit: (v: CreateFolderValues) => void
  pending: boolean
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateFolderValues>({
    resolver: zodResolver(createFolderSchema),
    values: { name: folder?.name ?? '' },
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{folder ? 'Rename folder' : 'New folder'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Folder name</Label>
            <Input id="name" autoFocus placeholder="e.g. Contracts" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>{folder ? 'Save' : 'Create'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
