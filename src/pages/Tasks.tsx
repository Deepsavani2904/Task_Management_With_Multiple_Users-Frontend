import { useState } from 'react'
import { useGetTasksQuery } from '../redux/api/taskApi.ts'
import TaskCard from '../components/taskCard/TaskCard.tsx'
import { Button } from '@/components/ui/button'
import type { TaskStatus } from '../types/Type.tsx'
import { useAppSelector } from '../hooks/useRedux.ts'
import TaskModal from '../components/modals/TaskModal.tsx'

const STATUS_FILTERS: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const Tasks = () => {
  const user = useAppSelector((s) => s.auth.user)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all')
  const [createOpen, setCreateOpen] = useState(false)
  const limit = 10

  const { data, isLoading, isFetching } = useGetTasksQuery({ page, limit })
  const tasks = data?.data?.data || []
  const pagination = data?.data?.pagination

  const filteredTasks = statusFilter === 'all'
    ? tasks
    : tasks.filter((task) => task.status === statusFilter)

  const statusCounts = tasks.reduce(
    (acc, task) => { acc[task.status] = (acc[task.status] || 0) + 1; return acc },
    {} as Record<string, number>
  )

  return (
    <div className="flex w-full bg-stone-950">

      <main className="flex-1 p-8 overflow-y-auto">
 
        <div className="flex flex-col sm:flex-row  sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">My Tasks</h1>
            <p className="text-stone-400 text-sm mt-1">{tasks.length} total tasks</p>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-orange-500 mt-3  sm:mt-0 hover:bg-orange-400 text-white font-medium cursor-pointer gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Task
          </Button>
        </div>


        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'To Do', count: statusCounts['todo'] || 0, color: 'text-stone-300', bg: 'bg-stone-800' },
            { label: 'In Progress', count: statusCounts['in_progress'] || 0, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Completed', count: statusCounts['completed'] || 0, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Cancelled', count: statusCounts['cancelled'] || 0, color: 'text-red-400', bg: 'bg-red-500/10' },
          ].map((stat) => (
            <div key={stat.label} className={`${stat.bg} rounded-xl p-4 border border-stone-800`}>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
              <p className="text-stone-500 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status.value}
              onClick={() => { setStatusFilter(status.value); setPage(1) }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                statusFilter === status.value
                  ? 'bg-orange-500 text-white'
                  : 'bg-stone-800 text-stone-400 hover:text-white hover:bg-stone-700'
              }`}
            >
              {status.label}
            </button>
          ))}
        </div>

   
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-stone-900 rounded-xl p-4 border border-stone-800 animate-pulse">
                <div className="h-4 bg-stone-800 rounded mb-3 w-3/4" />
                <div className="h-3 bg-stone-800 rounded mb-2 w-full" />
                <div className="h-3 bg-stone-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-stone-800 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">No tasks yet</h3>
            <p className="text-stone-500 text-sm mb-6">Create your first task to get started</p>
            <Button onClick={() => setCreateOpen(true)} className="bg-orange-500 hover:bg-orange-400 text-white cursor-pointer">
              Create Task
            </Button>
          </div>
        ) : (
          <>
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
              {filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={!pagination.hasPrevPage}
                  className="border-stone-700 bg-white text-black-500  cursor-pointer disabled:opacity-40"
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {[...Array(pagination.totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                        page === i + 1 ? 'bg-orange-500 text-white' : 'text-stone-400 hover:text-white hover:bg-stone-800'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((page) => page + 1)}
                  disabled={!pagination.hasNextPage}
                  className="border-stone-700 text-stone-300    hover:bg-stone-100 bg-white text-black-500 cursor-pointer disabled:opacity-40"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </main>
      <TaskModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  )
}

export default Tasks