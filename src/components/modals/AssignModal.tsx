import { useState } from 'react'
import { useAssignTaskMutation, useGetUsersForAssignQuery, useUnassignTaskMutation } from '../../redux/api/taskApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import type { Task } from '../../types/Type.tsx'

interface AssignModalProps {
  open: boolean
  onClose: () => void
  task: Task
}

const AssignModal = ({ open, onClose, task }: AssignModalProps) => {
  const [ selectedUserId, setSelectedUserId ] = useState<number | null>(task.assignedTo || null)

  const { data: usersData, isLoading } = useGetUsersForAssignQuery()
  const [ assignTask, { isLoading: assigning } ] = useAssignTaskMutation()
  const [ unassignTask, { isLoading: unassigning } ] = useUnassignTaskMutation()

  const users = usersData?.data || []

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      assignedTo: task.assignedTo || null,
    },
    validationSchema: Yup.object({
      assignedTo: Yup.number().nullable(),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      if (!values.assignedTo) return
      try {
        await assignTask({
          taskId: task.id,
          data: { assignedTo: values.assignedTo },
        }).unwrap()
        onClose()
      } catch { }
      finally {
        setSubmitting(false)
      }
    },
  })

  const handleAssign = () => {
    formik.handleSubmit()
  }

  const handleUnassign = async () => {
    try {
      await unassignTask(task.id).unwrap()
      setSelectedUserId(null)
      formik.setFieldValue('assignedTo', null)
      onClose()
    } catch { }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="
          bg-stone-900 border-stone-700 text-white
          w-[95vw] sm:w-[90vw] md:w-[420px] lg:max-w-sm
          max-h-[90vh] overflow-y-auto
          p-4 sm:p-5
        "
      >
        <DialogHeader>
          <DialogTitle className="text-white text-base sm:text-lg">
            Assign Task
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={formik.handleSubmit}>
          <div className="mt-2">
            <p className="text-stone-400 text-xs sm:text-sm mb-4 truncate">
              Assigning:{' '}
              <span className="text-white font-medium break-words">
                {task.title}
              </span>
            </p>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <svg className="animate-spin h-5 w-5 text-orange-500" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
              </div>
            ) : (
              <div className="space-y-2 max-h-[45vh] sm:max-h-64 overflow-y-auto pr-1">
                {users.map((user) => (
                  <button
                    type="button"
                    key={user.id}
                    onClick={() => {
                      setSelectedUserId(user.id)
                      formik.setFieldValue('assignedTo', user.id)
                    }}
                    className={`
                      w-full flex items-center gap-3 p-2 sm:p-3 rounded-lg border transition-all cursor-pointer
                      ${selectedUserId === user.id
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-stone-700 hover:border-stone-500 bg-stone-800'
                      }
                    `}
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center flex-shrink-0">
                      <span className="text-orange-400 text-xs font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    <div className="text-left min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        {user.name}
                      </p>
                      <p className="text-stone-400 text-xs truncate">
                        {user.email}
                      </p>
                    </div>

                    {selectedUserId === user.id && (
                      <svg className="w-4 h-4 text-orange-500 ml-auto flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                ))}

                {users.length === 0 && (
                  <p className="text-stone-500 text-sm text-center py-4">
                    No users available
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-4">

              {task.assignedTo && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleUnassign}
                  disabled={unassigning}
                  className="
                    w-full sm:flex-1
                    border-red-500/50 text-red-400
                    hover:bg-red-500/10 hover:text-red-300
                    cursor-pointer
                  "
                >
                  {unassigning ? 'Removing...' : 'Unassign'}
                </Button>
              )}

              <Button
                type="submit"
                onClick={handleAssign}
                disabled={
                  !formik.values.assignedTo ||
                  assigning ||
                  formik.values.assignedTo === task.assignedTo
                }
                className="
                  w-full sm:flex-1
                  bg-orange-500 hover:bg-orange-400
                  text-white cursor-pointer disabled:opacity-50
                "
              >
                {assigning ? 'Assigning...' : 'Assign'}
              </Button>

            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AssignModal