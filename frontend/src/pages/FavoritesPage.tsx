import { DocumentListView } from '@/components/document-list'

export default function FavoritesPage() {
  return (
    <DocumentListView
      title="Favorites"
      description="Documents you've starred for quick access."
      base={{ favorites: true }}
      showUpload={false}
      emptyTitle="No favorites yet"
      emptyDescription="Star a document to find it here quickly."
    />
  )
}
