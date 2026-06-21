import type { Ability, DocumentItem, Role, User } from '@/types'

/**
 * Frontend permission helpers. These mirror the backend rules for UX only —
 * the backend (PermissionService + policies) is the real gate.
 */

export function can(doc: DocumentItem | undefined, ability: Ability): boolean {
  return !!doc?.abilities?.includes(ability)
}

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  manager: 'Manager',
  staff: 'Staff',
  viewer: 'Viewer',
}

export function isAdmin(user?: User | null): boolean {
  return user?.role === 'super_admin' || user?.role === 'admin'
}

export function canUpload(user?: User | null): boolean {
  return !!user && user.role !== 'viewer'
}
