import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Share2 } from 'lucide-react'
import { api } from '@/lib/api'
import type { DocumentItem, Paginated } from '@/types'
import { fileIcon } from '@/lib/file-utils'
import { formatBytes, formatDate, cn } from '@/lib/utils'
import { PageHeader, EmptyState, ErrorState, TableSkeleton } from '@/components/shared'
import { DocumentActions } from '@/components/document-list'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'

export default function SharedPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['documents', 'shared'],
    queryFn: async () => (await api.get<Paginated<DocumentItem>>('/shared')).data,
  })
  const docs = data?.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader title="Shared with me" description="Documents other people have shared with you." />

      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <ErrorState message="Could not load shared documents." onRetry={() => refetch()} />
      ) : docs.length === 0 ? (
        <EmptyState
          icon={Share2}
          title="Nothing shared with you yet"
          description="When someone shares a document with you, it'll show up here."
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Owner</TableHead>
                <TableHead className="hidden sm:table-cell">Access</TableHead>
                <TableHead className="hidden lg:table-cell">Shared</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {docs.map((doc) => {
                const { icon: Icon, color } = fileIcon(doc.file_type)
                const grant = doc.permissions?.[0]?.permission
                return (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Icon className={cn('h-5 w-5 shrink-0', color)} />
                        <div className="min-w-0">
                          <Link to={`/documents/${doc.id}`} className="font-medium hover:text-primary hover:underline">
                            {doc.title}
                          </Link>
                          {/* ponytail: access level matters most — surface it on mobile where its column hides */}
                          {grant && <Badge variant="secondary" className="mt-1 capitalize sm:hidden">{grant}</Badge>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{doc.owner?.name ?? '—'}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {grant ? <Badge variant="secondary" className="capitalize">{grant}</Badge> : '—'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{formatDate(doc.updated_at)}</TableCell>
                    <TableCell><DocumentActions doc={doc} variant="default" /></TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
