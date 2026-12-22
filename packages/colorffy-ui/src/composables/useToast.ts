import type { Ref } from 'vue'
import type { IAlertProps } from '@/types/alert'
import type { IToastDisplay } from '@/types/toast'

type ToastVariant = NonNullable<IAlertProps['variant']>

interface ToastOptions {
  duration?: number // ms;
}

export function useToast(toast: Ref<IToastDisplay | null>) {
  function onToastMessage(variant: ToastVariant, message: string, opts?: ToastOptions) {
    if (!toast.value)
      return

    toast.value.showToast({ variant, message, duration: opts?.duration })
  }

  // Convenience helpers
  const success = (message: string, opts?: ToastOptions) => onToastMessage('success', message, opts)
  const warning = (message: string, opts?: ToastOptions) => onToastMessage('warning', message, opts)
  const danger = (message: string, opts?: ToastOptions) => onToastMessage('danger', message, opts)
  const info = (message: string, opts?: ToastOptions) => onToastMessage('info', message, opts)
  const primary = (message: string, opts?: ToastOptions) => onToastMessage('primary', message, opts)

  return {
    onToastMessage,
    success,
    warning,
    danger,
    info,
    primary
  }
}
