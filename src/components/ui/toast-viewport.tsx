import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react'
import { useCampus } from '@/context/campus-context'

export function ToastViewport() {
  const { toasts, dismissToast } = useCampus()

  if (!toasts.length) return null

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error'
              ? AlertCircle
              : Info

        const iconColor =
          toast.variant === 'success'
            ? 'text-[#059669]'
            : toast.variant === 'error'
              ? 'text-red-600'
              : 'text-[#FFD54F]'

        return (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-xl border border-[rgba(255,213,79,0.18)] bg-[#211719] p-3.5 shadow-lg"
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#FFF8EC]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#958B83]">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-[#958B83] hover:bg-[#2A1D1B] hover:text-[#C8C0B8]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

