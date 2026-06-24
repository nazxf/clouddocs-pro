import { Toaster as Sonner } from 'sonner'
import { useTheme } from '@/app/theme'

export function Toaster() {
  const { theme } = useTheme()
  return (
    <Sonner
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'rounded-lg border shadow-lg',
        },
      }}
    />
  )
}
