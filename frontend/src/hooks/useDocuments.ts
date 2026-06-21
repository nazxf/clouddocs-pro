import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { DocumentItem, Paginated } from '@/types'

export interface DocumentFilters {
  search?: string
  type?: string
  folder_id?: number
  favorites?: boolean
  trashed?: boolean
  sort?: string
  direction?: 'asc' | 'desc'
  page?: number
  per_page?: number
}

export function useDocuments(filters: DocumentFilters = {}) {
  return useQuery({
    queryKey: ['documents', filters],
    queryFn: async () => {
      const { data } = await api.get<Paginated<DocumentItem>>('/documents', { params: filters })
      return data
    },
    placeholderData: keepPreviousData,
  })
}

export function useDocument(id: number | string | undefined) {
  return useQuery({
    queryKey: ['document', id],
    enabled: !!id,
    queryFn: async () => {
      const { data } = await api.get<{ data: DocumentItem }>(`/documents/${id}`)
      return data.data
    },
  })
}

export function useDocumentMutations() {
  const qc = useQueryClient()
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['documents'] })
    qc.invalidateQueries({ queryKey: ['dashboard'] })
  }

  return {
    remove: useMutation({
      mutationFn: (id: number) => api.delete(`/documents/${id}`),
      onSuccess: invalidate,
    }),
    restore: useMutation({
      mutationFn: (id: number) => api.post(`/documents/${id}/restore`),
      onSuccess: invalidate,
    }),
    forceDelete: useMutation({
      mutationFn: (id: number) => api.delete(`/documents/${id}/permanent`),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: number; payload: Partial<DocumentItem> }) =>
        api.put(`/documents/${id}`, payload),
      onSuccess: (_d, v) => {
        invalidate()
        qc.invalidateQueries({ queryKey: ['document', v.id] })
      },
    }),
    toggleFavorite: useMutation({
      mutationFn: ({ id, on }: { id: number; on: boolean }) =>
        on ? api.post(`/documents/${id}/favorite`) : api.delete(`/documents/${id}/favorite`),
      onSuccess: invalidate,
    }),
  }
}
