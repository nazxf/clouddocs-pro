import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Folder } from '@/types'

export function useFolders() {
  return useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const { data } = await api.get<{ data: Folder[] }>('/folders')
      return data.data
    },
  })
}

export function useFolderMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['folders'] })

  return {
    create: useMutation({
      mutationFn: (payload: { name: string; parent_id?: number | null }) => api.post('/folders', payload),
      onSuccess: invalidate,
    }),
    rename: useMutation({
      mutationFn: ({ id, name }: { id: number; name: string }) => api.put(`/folders/${id}`, { name }),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: number) => api.delete(`/folders/${id}`),
      onSuccess: invalidate,
    }),
  }
}
