import {
  FileText, FileSpreadsheet, FileImage, File, Presentation, FileType,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  pdf:  { icon: FileType, color: 'text-red-500' },
  doc:  { icon: FileText, color: 'text-blue-500' },
  docx: { icon: FileText, color: 'text-blue-500' },
  txt:  { icon: FileText, color: 'text-slate-500' },
  csv:  { icon: FileSpreadsheet, color: 'text-emerald-500' },
  xls:  { icon: FileSpreadsheet, color: 'text-emerald-600' },
  xlsx: { icon: FileSpreadsheet, color: 'text-emerald-600' },
  ppt:  { icon: Presentation, color: 'text-orange-500' },
  pptx: { icon: Presentation, color: 'text-orange-500' },
  png:  { icon: FileImage, color: 'text-purple-500' },
  jpg:  { icon: FileImage, color: 'text-purple-500' },
  jpeg: { icon: FileImage, color: 'text-purple-500' },
}

export function fileIcon(type: string): { icon: LucideIcon; color: string } {
  return ICONS[type?.toLowerCase()] ?? { icon: File, color: 'text-slate-400' }
}

export const ALLOWED_EXTENSIONS = [
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'png', 'jpg', 'jpeg', 'txt', 'csv',
]

export const MAX_FILE_BYTES = 25 * 1024 * 1024 // 25 MB

export function validateFile(file: File): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `"${file.name}" has an unsupported type (.${ext}).`
  }
  if (file.size > MAX_FILE_BYTES) {
    return `"${file.name}" exceeds the 25 MB limit.`
  }
  return null
}

export function isPreviewable(type: string): boolean {
  return ['pdf', 'png', 'jpg', 'jpeg', 'txt', 'csv'].includes(type?.toLowerCase())
}
