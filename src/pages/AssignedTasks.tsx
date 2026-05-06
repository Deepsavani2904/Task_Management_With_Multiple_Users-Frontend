import { useState } from 'react'
import { useGetTasksQuery } from '../redux/api/taskApi'
import TaskCard from '../components/taskCard/TaskCard'
import type { TaskStatus } from '../types/Type'
import { useAppSelector } from '../hooks/useRedux'
import { Button } from '@/components/ui/button'

const STATUS_FILTERS: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const AssignedTasks = () => {
  const user = useAppSelector((s) => s.auth.user)

  const [ page, setPage ] = useState(1)
  const [ statusFilter, setStatusFilter ] = useState<TaskStatus | 'all'>('all')

  const limit = 10

  const { data, isLoading, isFetching } = useGetTasksQuery({ page, limit })

  const tasks = data?.data?.data || []
  const pagination = data?.data?.pagination

  const assignedTasks = tasks.filter(
    (task) => task.assignedTo === user?.id && task.userId !== user?.id
  )

  const filteredTasks =
    statusFilter === 'all'
      ? assignedTasks
      : assignedTasks.filter((task) => task.status === statusFilter)

  return (
    <div className="flex w-full bg-stone-950">
      <main className="flex-1 p-8">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Assigned to Me</h1>
          <p className="text-stone-400 text-sm mt-1">
            Tasks assigned to you by others — {assignedTasks.length} task
            {assignedTasks.length !== 1 ? 's' : ''}
          </p>
        </div>


        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status.value}
              onClick={() => {
                setStatusFilter(status.value)
                setPage(1)
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${statusFilter === status.value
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
            {[ ...Array(4) ].map((_, i) => (
              <div
                key={i}
                className="bg-stone-900 rounded-xl p-4 border border-stone-800 animate-pulse"
              >
                <div className="h-4 bg-stone-800 rounded mb-3 w-3/4" />
                <div className="h-3 bg-stone-800 rounded w-full" />
              </div>
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-stone-800 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <h3 className="text-white font-semibold mb-2">No assigned tasks</h3>
            <p className="text-stone-500 text-sm">
              When someone assigns a task to you, it'll appear here
            </p>
          </div>
        ) : (
          <>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'
                }`}
            >
              {filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} showActions={false} />
              ))}
            </div>


            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={!pagination.hasPrevPage}
                  className="border-stone-700 bg-white text-black cursor-pointer disabled:opacity-40 hover:bg-stone-100 transition-all"
                >
                  Previous
                </Button>

                <div className="flex items-center gap-1">
                  {[ ...Array(pagination.totalPages) ].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all cursor-pointer ${page === i + 1
                        ? 'bg-orange-500 text-white'
                        : 'text-stone-400 hover:text-white hover:bg-stone-800'
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!pagination.hasNextPage}
                  className="border-stone-700 bg-white text-black cursor-pointer disabled:opacity-40 hover:bg-stone-100 transition-all"
                >
                  Next
                </Button>

              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default AssignedTasks