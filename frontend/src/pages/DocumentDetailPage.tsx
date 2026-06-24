import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, Download, Share2, Star, Trash2, Pencil, Eye, History, MessageSquare,
  Send, RotateCcw, UploadCloud, Loader2, Globe, Lock, FileText,
} from 'lucide-react'
import { toast } from 'sonner'
import { useDocument, useDocumentMutations } from '@/hooks/useDocuments'
import { api, toastError } from '@/lib/api'
import { downloadDocument, previewUrl } from '@/lib/download'
import { fileIcon, isPreviewable, validateFile } from '@/lib/file-utils'
import { formatBytes, formatDateTime, relativeTime, initials, cn } from '@/lib/utils'
import { can } from '@/lib/permissions'
import { useAuth } from '@/app/auth'
import { LoadingState, ErrorState } from '@/components/shared'
import { ConfirmDelete } from '@/components/document-list'
import { ShareDialog } from '@/components/share-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'

export default function DocumentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data: doc, isLoading, isError, refetch } = useDocument(id)
  const { remove, toggleFavorite } = useDocumentMutations()
  const [shareOpen, setShareOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [comment, setComment] = useState('')
  const [preview, setPreview] = useState<string | null>(null)
  const versionInput = useRef<HTMLInputElement>(null)
  const [uploadingVersion, setUploadingVersion] = useState(false)
  const [versionNotes, setVersionNotes] = useState('')

  // Prefix match: useDocument keys on the raw (string) route param, so don't coerce to Number here.
  const invalidate = () => qc.invalidateQueries({ queryKey: ['document'] })

  const addComment = useMutation({
    mutationFn: (content: string) => api.post(`/documents/${id}/comments`, { content }),
    onSuccess: () => { setComment(''); invalidate(); qc.invalidateQueries({ queryKey: ['documents'] }) },
    onError: (e) => toastError(e),
  })
  const deleteComment = useMutation({
    mutationFn: (commentId: number) => api.delete(`/comments/${commentId}`),
    onSuccess: invalidate,
    onError: (e) => toastError(e),
  })
  const restoreVersion = useMutation({
    mutationFn: (versionId: number) => api.post(`/documents/${id}/versions/${versionId}/restore`),
    onSuccess: () => { toast.success('Version restored'); invalidate() },
    onError: (e) => toastError(e),
  })

  if (isLoading) return <LoadingState label="Loading document…" />
  if (isError || !doc) return <ErrorState message="Document not found or you don't have access." onRetry={() => refetch()} />

  const { icon: Icon, color } = fileIcon(doc.file_type)

  const openPreview = async () => {
    const url = await previewUrl(doc.id)
    if (url) {
      if (isPreviewable(doc.file_type) && /png|jpe?g/.test(doc.file_type)) setPreview(url)
      else window.open(url, '_blank')
    }
  }

  const uploadVersion = async (file: File) => {
    const err = validateFile(file)
    if (err) return toast.error(err)
    setUploadingVersion(true)
    const form = new FormData()
    form.append('file', file)
    if (versionNotes.trim()) form.append('notes', versionNotes.trim())
    try {
      await api.post(`/documents/${id}/versions`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('New version uploaded')
      setVersionNotes('')
      invalidate()
    } catch (e) {
      toastError(e)
    } finally {
      setUploadingVersion(false)
    }
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/documents"><ArrowLeft className="h-4 w-4" /> Back to documents</Link>
      </Button>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-secondary', color)}>
            <Icon className="h-7 w-7" />
          </div>
          <div>
            <span className="eyebrow">DOC-{String(doc.id).padStart(5, '0')}</span>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">{doc.title}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="registry">{doc.file_type} · {formatBytes(doc.file_size)} · v{doc.current_version}</span>
              <Badge variant={doc.visibility === 'organization' ? 'accent' : 'secondary'} className="gap-1">
                {doc.visibility === 'organization' ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                {doc.visibility === 'organization' ? 'Organization' : 'Private'}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => toggleFavorite.mutate({ id: doc.id, on: !doc.is_favorite }, { onSuccess: invalidate })}>
            <Star className={cn('h-4 w-4', doc.is_favorite && 'fill-warning text-warning')} />
          </Button>
          {isPreviewable(doc.file_type) && (
            <Button variant="outline" onClick={openPreview}><Eye className="h-4 w-4" /> Preview</Button>
          )}
          {can(doc, 'download') && (
            <Button variant="outline" onClick={() => downloadDocument(doc.id, doc.file_name)}><Download className="h-4 w-4" /> Download</Button>
          )}
          {can(doc, 'share') && (
            <Button onClick={() => setShareOpen(true)}><Share2 className="h-4 w-4" /> Share</Button>
          )}
          {can(doc, 'delete') && (
            <Button variant="outline" size="icon" className="text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          {/* Preview pane */}
          <Card>
            <CardContent className="p-0">
              {preview ? (
                <img src={preview} alt={doc.title} className="max-h-[480px] w-full rounded-lg object-contain" />
              ) : (
                <button
                  onClick={isPreviewable(doc.file_type) ? openPreview : undefined}
                  className={cn(
                    'flex w-full flex-col items-center justify-center gap-3 py-20 text-muted-foreground',
                    isPreviewable(doc.file_type) && 'cursor-pointer hover:bg-secondary/40',
                  )}
                >
                  <Icon className={cn('h-16 w-16', color)} />
                  <p className="text-sm">
                    {isPreviewable(doc.file_type) ? 'Click to preview' : 'No inline preview for this file type'}
                  </p>
                </button>
              )}
            </CardContent>
          </Card>

          <Tabs defaultValue="comments">
            <TabsList>
              <TabsTrigger value="comments"><MessageSquare className="h-4 w-4" /> Comments ({doc.comments?.length ?? 0})</TabsTrigger>
              <TabsTrigger value="versions"><History className="h-4 w-4" /> Versions ({doc.versions?.length ?? 0})</TabsTrigger>
            </TabsList>

            {/* Comments */}
            <TabsContent value="comments" className="space-y-4">
              {can(doc, 'comment') && (
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8"><AvatarFallback>{initials(user?.name)}</AvatarFallback></Avatar>
                  <div className="flex-1 space-y-2">
                    <Textarea placeholder="Add a comment…" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} />
                    <div className="flex justify-end">
                      <Button size="sm" disabled={!comment.trim() || addComment.isPending} onClick={() => addComment.mutate(comment.trim())}>
                        {addComment.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Comment
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              {doc.comments && doc.comments.length > 0 ? (
                <ul className="space-y-4">
                  {doc.comments.map((c) => (
                    <li key={c.id} className="flex gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback>{initials(c.user?.name)}</AvatarFallback></Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{c.user?.name ?? 'Unknown'}</span>
                          <span className="text-xs text-muted-foreground">{relativeTime(c.created_at)}</span>
                          {c.user?.id === user?.id && (
                            <button onClick={() => deleteComment.mutate(c.id)} className="ml-auto text-xs text-muted-foreground hover:text-destructive">
                              Delete
                            </button>
                          )}
                        </div>
                        <p className="mt-0.5 whitespace-pre-wrap text-sm">{c.content}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">No comments yet.</p>
              )}
            </TabsContent>

            {/* Versions */}
            <TabsContent value="versions" className="space-y-3">
              {can(doc, 'version') && (
                <>
                  <input ref={versionInput} type="file" hidden onChange={(e) => { if (e.target.files?.[0]) uploadVersion(e.target.files[0]); e.target.value = '' }} />
                  <Textarea
                    rows={2}
                    maxLength={500}
                    placeholder="Version notes (optional) — what changed?"
                    value={versionNotes}
                    onChange={(e) => setVersionNotes(e.target.value)}
                    disabled={uploadingVersion}
                  />
                  <Button variant="outline" className="w-full" disabled={uploadingVersion} onClick={() => versionInput.current?.click()}>
                    {uploadingVersion ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Upload new version
                  </Button>
                </>
              )}
              {doc.versions && doc.versions.length > 0 ? (
                <ul className="divide-y rounded-lg border">
                  {doc.versions.slice().sort((a, b) => b.version_number - a.version_number).map((v) => (
                    <li key={v.id} className="flex items-center gap-3 p-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary font-mono text-xs font-semibold">v{v.version_number}</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{v.file_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(v.file_size)} · {v.uploaded_by?.name ?? 'Unknown'} · {relativeTime(v.created_at)}
                        </p>
                        {v.notes && <p className="mt-0.5 truncate text-xs italic text-muted-foreground">{v.notes}</p>}
                      </div>
                      {v.is_current ? (
                        <Badge variant="stamp" className="text-success">Current</Badge>
                      ) : can(doc, 'version') ? (
                        <Button variant="ghost" size="sm" onClick={() => restoreVersion.mutate(v.id)}>
                          <RotateCcw className="h-4 w-4" /> Restore
                        </Button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">No version history.</p>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Detail label="Owner">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">{initials(doc.owner?.name)}</AvatarFallback></Avatar>
                  {doc.owner?.name ?? '—'}
                </div>
              </Detail>
              <Detail label="File name"><span className="truncate">{doc.file_name}</span></Detail>
              <Detail label="Type"><span className="uppercase">{doc.file_type}</span></Detail>
              <Detail label="Size">{formatBytes(doc.file_size)}</Detail>
              <Detail label="Folder">{doc.folder ? <Link to="/folders" className="text-primary hover:underline">{doc.folder.name}</Link> : '—'}</Detail>
              <Detail label="Version">v{doc.current_version}</Detail>
              <Separator />
              <Detail label="Created">{formatDateTime(doc.created_at)}</Detail>
              <Detail label="Modified">{formatDateTime(doc.updated_at)}</Detail>
            </CardContent>
          </Card>

          {doc.description && (
            <Card>
              <CardHeader><CardTitle className="text-base">Description</CardTitle></CardHeader>
              <CardContent><p className="whitespace-pre-wrap text-sm text-muted-foreground">{doc.description}</p></CardContent>
            </Card>
          )}

          {doc.tags && doc.tags.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Tags</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {doc.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Your access</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {doc.abilities.length > 0 ? (
                doc.abilities.map((a) => <Badge key={a} variant="stamp" className="text-primary">{a}</Badge>)
              ) : (
                <span className="text-sm text-muted-foreground">View only</span>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ShareDialog doc={doc} open={shareOpen} onOpenChange={setShareOpen} />
      <ConfirmDelete
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Move to trash?"
        description={`"${doc.title}" will be moved to trash.`}
        confirmLabel="Move to trash"
        onConfirm={() => remove.mutate(doc.id, { onSuccess: () => { toast.success('Moved to trash'); navigate('/documents') } })}
      />
    </div>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="registry shrink-0 pt-0.5">{label}</span>
      <span className="text-right text-sm font-medium">{children}</span>
    </div>
  )
}
