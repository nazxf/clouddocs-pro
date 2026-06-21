import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
})
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name is too short').max(255),
    email: z.string().email('Enter a valid email'),
    organization_name: z.string().min(2, 'Organization name is required').max(255),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Za-z]/, 'Must contain a letter')
      .regex(/[0-9]/, 'Must contain a number'),
    password_confirmation: z.string(),
    terms: z.literal(true, { message: 'You must accept the terms' }),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  })
export type RegisterValues = z.infer<typeof registerSchema>

export const renameSchema = z.object({
  title: z.string().min(1, 'Name is required').max(255),
})
export type RenameValues = z.infer<typeof renameSchema>

export const createFolderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(255),
  parent_id: z.number().nullable().optional(),
})
export type CreateFolderValues = z.infer<typeof createFolderSchema>

export const shareSchema = z.object({
  user_id: z.number().int().positive('Select a user'),
  permission: z.enum(['view', 'comment', 'edit', 'download', 'share', 'delete']),
  expires_at: z.string().optional().nullable(),
})
export type ShareValues = z.infer<typeof shareSchema>

export const inviteSchema = z.object({
  email: z.string().email('Enter a valid email'),
  role: z.enum(['admin', 'manager', 'staff', 'viewer']),
})
export type InviteValues = z.infer<typeof inviteSchema>

export const uploadMetaSchema = z.object({
  folder_id: z.number().nullable().optional(),
  visibility: z.enum(['private', 'organization']),
  description: z.string().max(2000).optional(),
  tags: z.array(z.string()).max(20).optional(),
})
export type UploadMetaValues = z.infer<typeof uploadMetaSchema>
