import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MoreHorizontal, Download, Share2, Pencil, Trash2, Star, Eye, RotateCcw,
  LayoutGrid, List as ListIcon, ArrowUpDown, Search, Upload, Files,
} from 'lucide-react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useDocuments, useDocumentMutations, type DocumentFilters } from '@/hooks/useDocuments'
import { fileIcon } from '@/lib/file-utils'
import { downloadDocument } from '@/lib/download'
import { formatBytes, formatDate, cn } from '@/lib/utils'
import { can, canUpload } from '@/lib/permissions'
import { useAuth } from '@/app/auth'
import { api, toastError } from '@/lib/api'
import { renameSchema, type RenameValues } from '@/schemas'
import type { DocumentItem } from '@/types'
import { PageHeader, EmptyState, ErrorState, TableSkeleton, Pagination } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { ShareDialog } from '@/components/share-dialog'

/** Registry code — every record gets a stable catalog number, archive-style. */
const docCode = (id: number | string) => `DOC-${String(id).padStart(5, '0')}`

const TYPE_OPTIONS = ['all', 'pdf', 'docx', 'xlsx', 'pptx', 'png', 'jpg', 'txt', 'csv']
const SORT_OPTIONS = [
  { value: 'updated_at:desc', label: 'Last modified' },
  { value: 'title:asc', label: 'Name (A–Z)' },
  { value: 'title:desc', label: 'Name (Z–A)' },
  { value: 'file_size:desc', label: 'Largest first' },
  { value: 'created_at:desc', label: 'Newest' },
]

interface Props {
  title: string
  description?: string
  base?: DocumentFilters
  variant?: 'default' | 'trash'
  showUpload?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

export function DocumentListView({
  title,
  description,
  base = {},
  variant = 'default',
  showUpload = true,
  emptyTitle = 'No documents found',
  emptyDescription = 'Try adjusting your filters, or upload a new document.',
}: Props) {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [sort, setSort] = useState('updated_at:desc')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [page, setPage] = useState(1)

  // Filters narrow the result set — jump back to page 1 so we don't land past the last page.
  useEffect(() => setPage(1), [search, type, sort])

  const [sortField, direction] = sort.split(':') as [string, 'asc' | 'desc']
  const filters: DocumentFilters = {
    ...base,
    search: search || undefined,
    type: type === 'all' ? undefined : type,
    sort: sortField,
    direction,
    page,
  }
  const { data, isLoading, isError, refetch, isFetching } = useDocuments(filters)
  const docs = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description}>
        {showUpload && canUpload(user) && (
          <Button asChild>
            <Link to="/upload"><Upload className="h-4 w-4" /> Upload</Link>
          </Button>
        )}
      </PageHeader>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search documents…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-full sm:w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map((t) => (
              <SelectItem key={t} value={t}>{t === 'all' ? 'All types' : t.toUpperCase()}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-full sm:w-44">
            <ArrowUpDown className="h-4 w-4" /><SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex rounded-lg border p-0.5">
          <Button variant={view === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setView('list')}>
            <ListIcon className="h-4 w-4" />
          </Button>
          <Button variant={view === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setView('grid')}>
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState message="Could not load documents." onRetry={() => refetch()} />
      ) : docs.length === 0 ? (
        <EmptyState
          icon={Files}
          title={emptyTitle}
          description={emptyDescription}
          action={
            showUpload && canUpload(user) ? (
              <Button asChild><Link to="/upload"><Upload className="h-4 w-4" /> Upload document</Link></Button>
            ) : undefined
          }
        />
      ) : view === 'grid' ? (
        <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', isFetching && 'opacity-70')}>
          {docs.map((doc) => <DocumentGridCard key={doc.id} doc={doc} variant={variant} />)}
        </div>
      ) : (
        <Card className={cn('overflow-hidden', isFetching && 'opacity-70')}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Owner</TableHead>
                <TableHead className="hidden sm:table-cell">Size</TableHead>
                <TableHead className="hidden lg:table-cell">Modified</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {docs.map((doc) => <DocumentRow key={doc.id} doc={doc} variant={variant} />)}
            </TableBody>
          </Table>
        </Card>
      )}

      {!isLoading && !isError && docs.length > 0 && (
        <Pagination meta={data?.meta} page={page} onPage={setPage} />
      )}
    </div>
  )
}

function useRowActions(doc: DocumentItem) {
  const { remove, restore, forceDelete, toggleFavorite } = useDocumentMutations()
  return {
    favorite: () =>
      toggleFavorite.mutate(
        { id: doc.id, on: !doc.is_favorite },
        { onSuccess: () => toast.success(doc.is_favorite ? 'Removed from favorites' : 'Added to favorites') },
      ),
    download: () => downloadDocument(doc.id, doc.file_name),
    trash: () => remove.mutate(doc.id, { onSuccess: () => toast.success('Moved to trash') }),
    restore: () => restore.mutate(doc.id, { onSuccess: () => toast.success('Document restored') }),
    destroy: () => forceDelete.mutate(doc.id, { onSuccess: () => toast.success('Permanently deleted') }),
  }
}

function DocumentRow({ doc, variant }: { doc: DocumentItem; variant: 'default' | 'trash' }) {
  const { icon: Icon, color } = fileIcon(doc.file_type)
  return (
    <TableRow className="group">
      <TableCell>
        <div className="flex items-center gap-3">
          <Icon className={cn('h-5 w-5 shrink-0', color)} />
          <div className="min-w-0">
            {variant === 'trash' ? (
              <span className="font-medium">{doc.title}</span>
            ) : (
              <Link to={`/documents/${doc.id}`} className="font-medium hover:text-primary hover:underline">
                {doc.title}
              </Link>
            )}
            <div className="flex items-center gap-1.5">
              <span className="registry">{docCode(doc.id)} · {doc.file_type}</span>
              {/* ponytail: surface size/date inline on mobile where their columns are hidden */}
              <span className="registry sm:hidden">· {formatBytes(doc.file_size)} · {formatDate(doc.updated_at)}</span>
              {doc.visibility === 'organization' && <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">Org</Badge>}
              {doc.is_favorite && <Star className="h-3 w-3 fill-warning text-warning" />}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{doc.owner?.name ?? '—'}</TableCell>
      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{formatBytes(doc.file_size)}</TableCell>
      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDate(doc.updated_at)}</TableCell>
      <TableCell><DocumentActions doc={doc} variant={variant} /></TableCell>
    </TableRow>
  )
}

function DocumentGridCard({ doc, variant }: { doc: DocumentItem; variant: 'default' | 'trash' }) {
  const { icon: Icon, color } = fileIcon(doc.file_type)
  return (
    <Card className="group relative flex flex-col p-4 transition-shadow hover:shadow-md">
      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <DocumentActions doc={doc} variant={variant} />
      </div>
      <div className={cn('flex h-12 w-12 items-center justify-center rounded-md bg-secondary', color)}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="mt-3 min-w-0 flex-1">
        {variant === 'trash' ? (
          <p className="truncate font-medium">{doc.title}</p>
        ) : (
          <Link to={`/documents/${doc.id}`} className="block truncate font-medium hover:text-primary">{doc.title}</Link>
        )}
        <p className="mt-0.5 text-xs text-muted-foreground">{formatBytes(doc.file_size)} · {formatDate(doc.updated_at)}</p>
      </div>
      <div className="mt-3 flex items-center gap-1.5 border-t border-dashed pt-2">
        <span className="registry">{docCode(doc.id)} · {doc.file_type}</span>
        {doc.is_favorite && <Star className="ml-auto h-3 w-3 fill-warning text-warning" />}
      </div>
    </Card>
  )
}

export function DocumentActions({ doc, variant }: { doc: DocumentItem; variant: 'default' | 'trash' }) {
  const actions = useRowActions(doc)
  const [renameOpen, setRenameOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [confirm, setConfirm] = useState<null | 'trash' | 'destroy'>(null)

  if (variant === 'trash') {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={actions.restore}><RotateCcw className="mr-2 h-4 w-4" /> Restore</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setConfirm('destroy')}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete permanently
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ConfirmDelete
          open={confirm === 'destroy'}
          onOpenChange={(o) => !o && setConfirm(null)}
          title="Delete permanently?"
          description="This will permanently delete the document and its file. This action cannot be undone."
          confirmLabel="Delete forever"
          onConfirm={actions.destroy}
        />
      </>
    )
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild><Link to={`/documents/${doc.id}`}><Eye className="mr-2 h-4 w-4" /> Open</Link></DropdownMenuItem>
          <DropdownMenuItem onClick={actions.favorite}>
            <Star className={cn('mr-2 h-4 w-4', doc.is_favorite && 'fill-warning text-warning')} />
            {doc.is_favorite ? 'Unfavorite' : 'Favorite'}
          </DropdownMenuItem>
          {can(doc, 'download') && (
            <DropdownMenuItem onClick={actions.download}><Download className="mr-2 h-4 w-4" /> Download</DropdownMenuItem>
          )}
          {can(doc, 'share') && (
            <DropdownMenuItem onClick={() => setShareOpen(true)}><Share2 className="mr-2 h-4 w-4" /> Share</DropdownMenuItem>
          )}
          {can(doc, 'edit') && (
            <DropdownMenuItem onClick={() => setRenameOpen(true)}><Pencil className="mr-2 h-4 w-4" /> Rename</DropdownMenuItem>
          )}
          {can(doc, 'delete') && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setConfirm('trash')}>
                <Trash2 className="mr-2 h-4 w-4" /> Move to trash
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <RenameDialog doc={doc} open={renameOpen} onOpenChange={setRenameOpen} />
      <ShareDialog doc={doc} open={shareOpen} onOpenChange={setShareOpen} />
      <ConfirmDelete
        open={confirm === 'trash'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Move to trash?"
        description={`"${doc.title}" will be moved to trash. You can restore it later.`}
        confirmLabel="Move to trash"
        onConfirm={actions.trash}
      />
    </>
  )
}

function RenameDialog({ doc, open, onOpenChange }: { doc: DocumentItem; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { update } = useDocumentMutations()
  const { register, handleSubmit, formState: { errors } } = useForm<RenameValues>({
    resolver: zodResolver(renameSchema),
    values: { title: doc.title },
  })
  const onSubmit = (values: RenameValues) =>
    update.mutate(
      { id: doc.id, payload: { title: values.title } },
      {
        onSuccess: () => { toast.success('Renamed'); onOpenChange(false) },
        onError: (e) => toastError(e),
      },
    )
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Rename document</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Name</Label>
            <Input id="title" autoFocus {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={update.isPending}>Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ConfirmDelete({
  open, onOpenChange, title, description, confirmLabel, onConfirm,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
