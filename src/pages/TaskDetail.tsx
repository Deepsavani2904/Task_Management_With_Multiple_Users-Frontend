import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useGetTaskQuery } from '../redux/api/taskApi'
import StatusBadge from '../components/badges/StatusBadge'
import { useAppSelector } from '../hooks/useRedux'
import { Button } from '@/components/ui/button'
import FilesSection from '../components/files/FileSection'
import CommentsSection from '../components/comments/CommentSection'
import TaskModal from '../components/modals/TaskModal'
import AssignModal from '../components/modals/AssignModal'
import { useTaskSocket } from '@/hooks/useTaskSocket'

const TaskDetail = () => {
  const { taskId } = useParams<{ taskId: string }>()
  const navigate = useNavigate()
  const currentUser = useAppSelector((s) => s.auth.user)

  const [ editOpen, setEditOpen ] = useState(false)
  const [ assignOpen, setAssignOpen ] = useState(false)
  const [ activeTab, setActiveTab ] = useState<'comments' | 'files'>('comments')

  const { data, isLoading, isError } = useGetTaskQuery(Number(taskId), { skip: !taskId })
  const task = data?.data
  useTaskSocket(Number(taskId))

  const isCreator = currentUser?.id === task?.userId

  const isOverdue =
    task?.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== 'completed' &&
    task.status !== 'cancelled'

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })

  return (
    <div className="flex w-full bg-stone-950 min-h-screen">
      <main className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-screen">
            <svg className="animate-spin h-8 w-8 text-orange-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          </div>
        ) : isError || !task ? (
          <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center">
            <p className="text-stone-400">Task not found or access denied.</p>
            <Button onClick={() => navigate('/dashboard')} variant="outline" className="border-stone-600 text-stone-300 cursor-pointer">
              Back to Dashboard
            </Button>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 md:px-8 lg:px-8 py-6 md:py-8">


            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-stone-400 hover:text-white transition-colors text-sm mb-6"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </button>


            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-6 mb-6">


              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">

                <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight break-words">
                  {task.title}
                </h1>

                {isCreator && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAssignOpen(true)}
                      className="text-xs cursor-pointer"
                    >
                      Assign
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => setEditOpen(true)}
                      className="bg-orange-500 hover:bg-orange-400 text-white cursor-pointer text-xs"
                    >
                      Edit
                    </Button>
                  </div>
                )}
              </div>

      
              {task.description && (
                <p className="text-stone-400 text-sm leading-relaxed mb-4 break-words">
                  {task.description}
                </p>
              )}


              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={task.status} size="md" />

                {task.dueDate && (
                  <span className={`text-xs sm:text-sm px-3 py-1 rounded-full flex items-center gap-1.5
                    ${isOverdue ? 'bg-red-500/20 text-red-400' : 'bg-stone-800 text-stone-400'}`}>
                    {isOverdue ? 'Overdue · ' : ''}{formatDate(task.dueDate)}
                  </span>
                )}
              </div>


              <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-5 pt-5 border-t border-stone-800">

                {task.creator && (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-stone-700 flex items-center justify-center">
                      <span className="text-stone-300 text-xs font-semibold">
                        {task.creator.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-stone-500 text-xs">Created by</p>
                      <p className="text-white text-sm">{task.creator.name}</p>
                    </div>
                  </div>
                )}

                {task.assignee && (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                      <span className="text-orange-400 text-xs font-semibold">
                        {task.assignee.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-stone-500 text-xs">Assigned</p>
                      <p className="text-white text-sm">{task.assignee.name}</p>
                    </div>
                  </div>
                )}

                <div className="sm:ml-auto text-left sm:text-right">
                  <p className="text-stone-500 text-xs">Created</p>
                  <p className="text-stone-400 text-sm">{formatDate(task.createdAt)}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1 mb-6 bg-stone-900 border border-stone-800 rounded-xl p-1 w-fit max-w-full overflow-x-auto">
              {([ 'comments', 'files' ] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize whitespace-nowrap ${activeTab === tab ? 'bg-orange-500 text-white' : 'text-stone-400 hover:text-white'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>


            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-6 overflow-hidden">
              {activeTab === 'comments'
                ? <CommentsSection taskId={task.id} />
                : <FilesSection taskId={task.id} taskOwnerId={task.userId} />
              }
            </div>
          </div>
        )}
      </main>

      {task && <TaskModal open={editOpen} onClose={() => setEditOpen(false)} task={task} />}
      {task && <AssignModal open={assignOpen} onClose={() => setAssignOpen(false)} task={task} />}
    </div>
  )
}

export default TaskDetail