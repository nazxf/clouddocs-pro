import { DocumentListView } from '@/components/document-list'

export default function DocumentsPage() {
  return (
    <DocumentListView
      title="Documents"
      description="All documents you can access in your organization."
      emptyTitle="No documents yet"
      emptyDescription="Upload your first document to get started."
    />
  )
}
