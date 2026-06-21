import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { ActivityLog, DashboardStats, DocumentItem } from '@/types'

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => (await api.get<DashboardStats>('/dashboard/stats')).data,
  })
}

export function useRecentDocuments() {
  return useQuery({
    queryKey: ['dashboard', 'recent-documents'],
    queryFn: async () => (await api.get<{ data: DocumentItem[] }>('/dashboard/recent-documents')).data.data,
  })
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ['dashboard', 'recent-activity'],
    queryFn: async () => (await api.get<{ data: ActivityLog[] }>('/dashboard/recent-activity')).data.data,
  })
}

export interface ChartData {
  file_types: { type: string; count: number; size: number }[]
  upload_trend: { month: string; uploads: number }[]
  storage: { used: number; limit: number }
}

export function useDashboardCharts() {
  return useQuery({
    queryKey: ['dashboard', 'charts'],
    queryFn: async () => (await api.get<ChartData>('/dashboard/charts')).data,
  })
}
