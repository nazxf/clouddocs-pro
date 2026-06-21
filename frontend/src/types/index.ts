export type Role = 'super_admin' | 'admin' | 'manager' | 'staff' | 'viewer'
export type UserStatus = 'active' | 'disabled' | 'invited'
export type Permission = 'owner' | 'view' | 'comment' | 'edit' | 'download' | 'share' | 'delete'
export type Ability = 'view' | 'download' | 'comment' | 'edit' | 'share' | 'version' | 'delete'

export interface Organization {
  id: number
  name: string
  slug: string
}

export interface User {
  id: number
  organization_id: number
  name: string
  email: string
  avatar_url: string | null
  role: Role
  status: UserStatus
  organization?: Organization
  created_at?: string
}

export interface Owner {
  id: number
  name: string
  email: string
  avatar_url: string | null
}

export interface DocumentItem {
  id: number
  title: string
  file_name: string
  file_type: string
  mime_type: string
  file_size: number
  description: string | null
  tags: string[]
  status: string
  visibility: 'private' | 'organization'
  current_version: number
  is_deleted: boolean
  deleted_at: string | null
  folder_id: number | null
  folder?: { id: number; name: string } | null
  owner?: Owner
  is_favorite?: boolean
  abilities: Ability[]
  created_at: string
  updated_at: string
  permissions?: DocumentPermission[]
  versions?: DocumentVersion[]
  comments?: DocumentComment[]
}

export interface DocumentPermission {
  id: number
  document_id: number
  user_id: number
  permission: Permission
  expires_at: string | null
  user?: Owner
}

export interface DocumentVersion {
  id: number
  version_number: number
  file_name: string
  file_size: number
  notes: string | null
  uploaded_by: { id: number; name: string } | null
  is_current: boolean
  created_at: string
}

export interface DocumentComment {
  id: number
  content: string
  user?: Owner
  created_at: string
}

export interface Folder {
  id: number
  name: string
  parent_id: number | null
  path: string | null
  owner?: { id: number; name: string }
  children?: Folder[]
  documents_count?: number
  created_at: string
}

export interface ActivityLog {
  id: number
  action: string
  metadata: Record<string, unknown> | null
  ip_address: string | null
  user_agent: string | null
  user?: Owner | null
  document?: { id: number; title: string } | null
  created_at: string
}

export interface DashboardStats {
  total_documents: number
  storage_used: number
  storage_limit: number
  uploaded_this_month: number
  shared_documents: number
  deleted_documents: number
}

export interface Paginated<T> {
  data: T[]
  meta?: {
    current_page: number
    last_page: number
    total: number
    per_page: number
  }
  links?: unknown
}
