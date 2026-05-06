import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeleteTaskMutation } from '../../redux/api/taskApi.ts'
import StatusBadge from '../badges/StatusBadge.tsx'
import TaskModal from '../modals/TaskModal.tsx'
import AssignModal from '../modals/AssignModal.tsx'
import DeleteConfirmModal from '../modals/DeleteConfirmModal.tsx'
import type { Task } from '../../types/Type.tsx'
import { useAppSelector } from '../../hooks/useRedux.ts'

interface TaskCardProps {
  task: Task
  showActions?: boolean
}

const TaskCard = ({ task, showActions = true }: TaskCardProps) => {
  const navigate = useNavigate()
  const currentUser = useAppSelector((s) => s.auth.user)
  const [ deleteTask, { isLoading: deleting } ] = useDeleteTaskMutation()
  const [ editOpen, setEditOpen ] = useState(false)
  const [ assignOpen, setAssignOpen ] = useState(false)
  const [ deleteOpen, setDeleteOpen ] = useState(false)

  const isCreator = currentUser?.id === task.userId
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== 'completed' &&
    task.status !== 'cancelled'

  const handleDelete = async () => {
    await deleteTask(task.id).unwrap()
    setDeleteOpen(false)
  }

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <>
      <div
        className="bg-stone-900 border border-stone-800 rounded-xl p-4 hover:border-stone-600 transition-all group cursor-pointer"
        onClick={() => navigate(`/task/${task.id}`)}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-white font-medium text-sm leading-snug line-clamp-2 flex-1">
            {task.title}
          </h3>
          {showActions && isCreator && (
            <div
              className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setEditOpen(true)}
                className="p-1.5 rounded-md hover:bg-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer"
                title="Edit"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button
                onClick={() => setAssignOpen(true)}
                className="p-1.5 rounded-md hover:bg-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer"
                title="Assign"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>
              <button
                onClick={() => setDeleteOpen(true)}
                className="p-1.5 rounded-md hover:bg-red-500/20 text-stone-400 hover:text-red-400 transition-colors cursor-pointer"
                title="Delete"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {task.description && (
          <p className="text-stone-500 text-xs line-clamp-2 mb-3">{task.description}</p>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={task.status} />
          {task.dueDate && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${isOverdue ? 'bg-red-500/20 text-red-400' : 'bg-stone-800 text-stone-400'}`}>
              {isOverdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
            </span>
          )}
        </div>

        {(task.assignee || task.creator) && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-800">
            {task.creator && (
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-stone-700 flex items-center justify-center">
                  <span className="text-stone-300 text-xs font-medium">
                    {task.creator.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-stone-500 text-xs">{task.creator.name}</span>
              </div>
            )}
            {task.assignee && (
              <div className="flex items-center gap-1.5 ml-auto">
                <span className="text-stone-500 text-xs">→</span>
                <div className="w-5 h-5 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                  <span className="text-orange-400 text-xs font-medium">
                    {task.assignee.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-stone-400 text-xs">{task.assignee.name}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <TaskModal open={editOpen} onClose={() => setEditOpen(false)} task={task} />
      <AssignModal open={assignOpen} onClose={() => setAssignOpen(false)} task={task} />
      <DeleteConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Task"
        description={`Are you sure you want to delete "${task.title}"? This will also remove all comments and files.`}
      />
    </>
  )
}

export default TaskCard