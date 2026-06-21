import { api, toastError } from './api'

/** Fetch a protected file as a blob (sends the bearer token) and trigger a browser download. */
export async function downloadDocument(id: number, fileName: string) {
  try {
    const { data } = await api.get(`/documents/${id}/download`, { responseType: 'blob' })
    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    // Defer revoke: revoking on the same tick can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  } catch (e) {
    toastError(e, 'Could not download this file.')
  }
}

/** Open a protected file inline in a new tab (preview). */
export async function previewUrl(id: number): Promise<string | null> {
  try {
    const { data } = await api.get(`/documents/${id}/preview`, { responseType: 'blob' })
    return URL.createObjectURL(data)
  } catch (e) {
    toastError(e, 'Could not load preview.')
    return null
  }
}
