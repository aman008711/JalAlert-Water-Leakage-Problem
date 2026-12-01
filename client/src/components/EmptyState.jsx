import { Droplet, Search } from 'lucide-react'

export default function EmptyState({
  title = 'No complaints found',
  description = 'There are no water leakage complaints matching your selected criteria.',
  actionLabel,
  onAction,
  icon: Icon = Search
}) {
  return (
    <div className="text-center py-12 px-4 rounded-3xl bg-white border border-dashed border-slate-200">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
        <Icon className="w-8 h-8 opacity-80" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition"
        >
          <Droplet className="w-4 h-4" /> {actionLabel}
        </button>
      )}
    </div>
  )
}
