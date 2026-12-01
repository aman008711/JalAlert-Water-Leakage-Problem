import { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showNotification = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setNotifications((prev) => [...prev, { id, message, type }])

      if (duration > 0) {
        setTimeout(() => {
          dismissNotification(id)
        }, duration)
      }
    },
    [dismissNotification]
  )

  const notifySuccess = useCallback(
    (message) => showNotification(message, 'success'),
    [showNotification]
  )

  const notifyError = useCallback(
    (message) => showNotification(message, 'error', 5000),
    [showNotification]
  )

  return (
    <NotificationContext.Provider
      value={{ notifySuccess, notifyError }}
    >
      {children}

      {/* Toast Container */}
      <div
        aria-live="polite"
        className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
      >
        {notifications.map((item) => {
          const styles = {
            success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
            error: 'bg-rose-50 border-rose-200 text-rose-900',
            info: 'bg-blue-50 border-blue-200 text-blue-900'
          }[item.type] || 'bg-white border-slate-200 text-slate-800'

          const Icon = {
            success: CheckCircle2,
            error: AlertCircle,
            info: Info
          }[item.type] || Info

          const iconColor = {
            success: 'text-emerald-600',
            error: 'text-rose-600',
            info: 'text-blue-600'
          }[item.type] || 'text-slate-600'

          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-lg backdrop-blur-xs animate-in slide-in-from-right-4 duration-150 ${styles}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
              <p className="text-xs font-semibold flex-1 leading-relaxed">{item.message}</p>
              <button
                type="button"
                onClick={() => dismissNotification(item.id)}
                className="text-slate-400 hover:text-slate-700 p-0.5 rounded-lg"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </NotificationContext.Provider>
  )
}

export function useNotification() {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider')
  }
  return context
}
