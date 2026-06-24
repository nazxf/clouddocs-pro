import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Paginated, Role, User } from '@/types'

export function useUsers(filters: { search?: string; role?: string; status?: string; page?: number } = {}) {
  return useQuery({
    queryKey: ['users', filters],
    queryFn: async () => (await api.get<Paginated<User>>('/admin/users', { params: filters })).data,
  })
}

export function useUserMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['users'] })

  return {
    invite: useMutation({
      mutationFn: (payload: { email: string; role: string }) => api.post('/admin/users/invite', payload),
      onSuccess: invalidate,
    }),
    updateRole: useMutation({
      mutationFn: ({ id, role }: { id: number; role: Role }) => api.put(`/admin/users/${id}/role`, { role }),
      onSuccess: invalidate,
    }),
    disable: useMutation({
      mutationFn: (id: number) => api.put(`/admin/users/${id}/disable`),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: number) => api.delete(`/admin/users/${id}`),
      onSuccess: invalidate,
    }),
  }
}
