import { toast } from 'sonner'

export const showSuccess = (message?: string) => {
  toast.success(message || 'Operation successful')
}

export const showError = (error: any, fallback = 'Something went wrong') => {
  const message =
    error?.error?.data?.message ||
    error?.data?.message ||
    error?.message ||
    fallback

  toast.error(message)
}