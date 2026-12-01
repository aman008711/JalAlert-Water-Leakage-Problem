export default function StatusBadge({ status, size = 'md' }) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-semibold',
    lg: 'px-3 py-1.5 text-sm font-semibold'
  }[size] || 'px-2.5 py-1 text-xs font-semibold'

  const styles = {
    Pending: 'bg-amber-100 text-amber-800 border border-amber-300',
    Approved: 'bg-cyan-100 text-cyan-800 border border-cyan-300',
    Assigned: 'bg-indigo-100 text-indigo-800 border border-indigo-300',
    'In Progress': 'bg-blue-100 text-blue-800 border border-blue-300',
    Resolved: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
    Rejected: 'bg-rose-100 text-rose-800 border border-rose-300'
  }[status] || 'bg-slate-100 text-slate-800 border border-slate-200'

  return (
    <span className={`inline-flex items-center rounded-full capitalize ${sizeClasses} ${styles}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70"></span>
      {status}
    </span>
  )
}
