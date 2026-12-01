export default function StatCard({ title, value, icon: Icon, changeText, color = 'blue' }) {
  const colorSchemes = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-100',
      iconBg: 'bg-blue-600 text-white'
    },
    sky: {
      bg: 'bg-sky-50',
      text: 'text-sky-700',
      border: 'border-sky-100',
      iconBg: 'bg-sky-500 text-white'
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-100',
      iconBg: 'bg-amber-500 text-white'
    },
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-100',
      iconBg: 'bg-emerald-600 text-white'
    },
    rose: {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-100',
      iconBg: 'bg-rose-600 text-white'
    }
  }

  const scheme = colorSchemes[color] || colorSchemes.blue

  return (
    <div className={`p-5 rounded-2xl bg-white border ${scheme.border} shadow-xs hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
          {changeText && (
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              {changeText}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${scheme.iconBg} shadow-sm`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  )
}
