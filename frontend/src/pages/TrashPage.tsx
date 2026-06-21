import { DocumentListView } from '@/components/document-list'

export default function TrashPage() {
  return (
    <DocumentListView
      title="Trash"
      description="Deleted documents are kept here until permanently removed."
      base={{ trashed: true }}
      variant="trash"
      showUpload={false}
      emptyTitle="Trash is empty"
      emptyDescription="Documents you delete will appear here."
    />
  )
}
