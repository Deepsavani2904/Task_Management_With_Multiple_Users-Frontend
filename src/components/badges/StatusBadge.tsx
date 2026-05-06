import type { TaskStatus } from '../../types/Type.tsx'


const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: 'To Do', className: 'bg-stone-700 text-stone-300' },
  in_progress: { label: 'In Progress', className: 'bg-blue-500/20 text-blue-400 border border-blue-500/30' },
  completed: { label: 'Completed', className: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' },
  cancelled: { label: 'Cancelled', className: 'bg-red-500/20 text-red-400 border border-red-500/30' },
}

interface StatusBadgeProps {
  status: TaskStatus
  size?: 'sm' | 'md'
}

const StatusBadge = ({ status, size = 'sm' }: StatusBadgeProps) => {
  const config = statusConfig[ status ]
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${config.className} ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}`}>
      {config.label}
    </span>
  )
}

export default StatusBadge