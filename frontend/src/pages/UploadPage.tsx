import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UploadCloud, X, CheckCircle2, AlertCircle, Loader2, FolderOpen,
} from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { api, apiError } from '@/lib/api'
import { validateFile, fileIcon, ALLOWED_EXTENSIONS } from '@/lib/file-utils'
import { formatBytes, cn } from '@/lib/utils'
import { useFolders } from '@/hooks/useFolders'
import { useAuth } from '@/app/auth'
import { canUpload } from '@/lib/permissions'
import { PageHeader } from '@/components/shared'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

type Status = 'queued' | 'uploading' | 'done' | 'error'
interface QueueItem {
  id: string
  file: File
  progress: number
  status: Status
  error?: string
}

let uid = 0

export default function UploadPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const folders = useFolders()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [folderId, setFolderId] = useState<string>('none')
  const [visibility, setVisibility] = useState<'private' | 'organization'>('private')
  const [description, setDescription] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [uploading, setUploading] = useState(false)

  if (!canUpload(user)) {
    return (
      <div className="space-y-6">
        <PageHeader title="Upload" />
        <Card><CardContent className="flex flex-col items-center gap-2 py-16 text-center">
          <AlertCircle className="h-8 w-8 text-warning" />
          <p className="font-medium">You don&apos;t have permission to upload.</p>
          <p className="text-sm text-muted-foreground">Viewer accounts are read-only. Contact an administrator.</p>
        </CardContent></Card>
      </div>
    )
  }

  const addFiles = (files: FileList | File[]) => {
    const next: QueueItem[] = []
    for (const file of Array.from(files)) {
      const error = validateFile(file)
      if (error) {
        toast.error(error)
        continue
      }
      next.push({ id: `f${uid++}`, file, progress: 0, status: 'queued' })
    }
    if (next.length) setQueue((q) => [...q, ...next])
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
  }

  const removeItem = (id: string) => setQueue((q) => q.filter((i) => i.id !== id))

  const update = (id: string, patch: Partial<QueueItem>) =>
    setQueue((q) => q.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const startUpload = async () => {
    const pending = queue.filter((i) => i.status === 'queued' || i.status === 'error')
    if (!pending.length) return
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 20)
    setUploading(true)
    let success = 0

    for (const item of pending) {
      update(item.id, { status: 'uploading', progress: 0, error: undefined })
      const form = new FormData()
      form.append('file', item.file)
      form.append('title', item.file.name.replace(/\.[^.]+$/, ''))
      form.append('visibility', visibility)
      if (folderId !== 'none') form.append('folder_id', folderId)
      if (description.trim()) form.append('description', description.trim())
      tags.forEach((t) => form.append('tags[]', t))

      try {
        await api.post('/documents', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            const pct = e.total ? Math.round((e.loaded / e.total) * 100) : 0
            update(item.id, { progress: pct })
          },
        })
        update(item.id, { status: 'done', progress: 100 })
        success++
      } catch (e) {
        update(item.id, { status: 'error', error: apiError(e, 'Upload failed') })
      }
    }

    setUploading(false)
    qc.invalidateQueries({ queryKey: ['documents'] })
    qc.invalidateQueries({ queryKey: ['dashboard'] })
    if (success > 0) {
      toast.success(`${success} document${success > 1 ? 's' : ''} uploaded`)
    }
  }

  const allDone = queue.length > 0 && queue.every((i) => i.status === 'done')

  return (
    <div className="space-y-6">
      <PageHeader title="Upload documents" description="Add files to your organization's library.">
        {allDone && <Button variant="outline" onClick={() => navigate('/documents')}>Go to documents</Button>}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Dropzone */}
        <div className="lg:col-span-2">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed py-16 text-center transition-colors',
              dragging ? 'border-primary bg-primary/5' : 'hover:border-primary/50 hover:bg-secondary/40',
            )}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="mt-4 font-medium">Drag &amp; drop files here</p>
            <p className="text-sm text-muted-foreground">or click to browse</p>
            <p className="mt-3 max-w-md text-xs text-muted-foreground">
              {ALLOWED_EXTENSIONS.join(', ').toUpperCase()} · up to 25 MB each
            </p>
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              accept={ALLOWED_EXTENSIONS.map((e) => '.' + e).join(',')}
              onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = '' }}
            />
          </div>

          {queue.length > 0 && (
            <div className="mt-4 space-y-2">
              {queue.map((item) => {
                const { icon: Icon, color } = fileIcon(item.file.name.split('.').pop() ?? '')
                return (
                  <Card key={item.id}>
                    <CardContent className="flex items-center gap-3 p-3">
                      <Icon className={cn('h-8 w-8 shrink-0', color)} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium">{item.file.name}</p>
                          <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(item.file.size)}</span>
                        </div>
                        {item.status === 'uploading' && <Progress value={item.progress} className="mt-2 h-1.5" />}
                        {item.status === 'error' && <p className="mt-1 text-xs text-destructive">{item.error}</p>}
                      </div>
                      <div className="shrink-0">
                        {item.status === 'done' ? (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        ) : item.status === 'uploading' ? (
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        ) : item.status === 'error' ? (
                          <AlertCircle className="h-5 w-5 text-destructive" />
                        ) : (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeItem(item.id)}>
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-2">
                <Label>Folder</Label>
                <Select value={folderId} onValueChange={setFolderId}>
                  <SelectTrigger><FolderOpen className="h-4 w-4" /><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No folder</SelectItem>
                    {folders.data?.map((f) => <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Visibility</Label>
                <Select value={visibility} onValueChange={(v) => setVisibility(v as typeof visibility)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private — only people you share with</SelectItem>
                    <SelectItem value="organization">Organization — everyone can view</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="upload-description">Description <span className="text-muted-foreground">(optional)</span></Label>
                <Textarea
                  id="upload-description"
                  rows={3}
                  maxLength={2000}
                  placeholder="What's in these files?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="upload-tags">Tags <span className="text-muted-foreground">(optional)</span></Label>
                <Input
                  id="upload-tags"
                  placeholder="contract, q3, finance"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                />
                <p className="registry">Comma-separated · up to 20</p>
              </div>
              <Button
                className="w-full"
                disabled={uploading || queue.every((i) => i.status === 'done')}
                onClick={startUpload}
              >
                {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                Upload {queue.filter((i) => i.status !== 'done').length || ''} file{queue.filter((i) => i.status !== 'done').length === 1 ? '' : 's'}
              </Button>
            </CardContent>
          </Card>
          <p className="px-1 text-xs text-muted-foreground">
            Files are stored privately and scoped to your organization. Sharing is controlled per-document after upload.
          </p>
        </div>
      </div>
    </div>
  )
}
