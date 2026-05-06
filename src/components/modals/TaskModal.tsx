import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useCreateTaskMutation, useUpdateTaskMutation } from '../../redux/api/taskApi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Task } from '../../types/Type'

interface TaskModalProps {
  open: boolean
  onClose: () => void
  task?: Task | null
}

const TaskModal = ({ open, onClose, task }: TaskModalProps) => {
  const [ createTask, { isLoading: creating } ] = useCreateTaskMutation()
  const [ updateTask, { isLoading: updating } ] = useUpdateTaskMutation()
  const isEditing = !!task

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  const validate = (values: { title: string; description: string; status: string; dueDate: string }) => {
    const errors: { title?: string; description?: string; status?: string; dueDate?: string } = {}

    if (!values.title.trim()) {
      errors.title = 'Title is required'
    } else if (values.title.trim().length < 1) {
      errors.title = 'Title must be at least 1 character'
    }

    if (values.description && values.description.length > 500) {
      errors.description = 'Description must be 500 characters or less'
    }

    const validStatuses = ['todo', 'in_progress', 'completed', 'cancelled']
    if (!values.status) {
      errors.status = 'Status is required'
    } else if (!validStatuses.includes(values.status)) {
      errors.status = 'Invalid status selected'
    }

    if (!values.dueDate) {
      errors.dueDate = 'Due date is required'
    } else {
      const selected = new Date(values.dueDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (selected <= today) {
        errors.dueDate = 'Due date must be after today'
      }
    }
    return errors
  }

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'todo',
      dueDate: task?.dueDate ? task.dueDate.split('T')[ 0 ] : '',
    },
    validate,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = {
          title: values.title.trim(),
          description: values.description || undefined,
          status: values.status as any,
          dueDate: values.dueDate || undefined,
        }

        if (isEditing && task) {
          await updateTask({ taskId: task.id, data: payload }).unwrap()
        } else {
          await createTask(payload).unwrap()
        }

        resetForm()
        onClose()
      } finally {
        setSubmitting(false)
      }
    },
  })

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="
        bg-stone-900 border-stone-700 text-white 
        w-[95vw] sm:w-[90vw] md:max-w-md
        max-h-[90vh] overflow-y-auto
        p-4 sm:p-6
      ">
        <DialogHeader>
          <DialogTitle className="text-white text-lg font-semibold">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={formik.handleSubmit} className="space-y-4 mt-2">

          <div className="space-y-1.5">
            <Label className="text-stone-300 text-sm">Title *</Label>
            <Input
              {...formik.getFieldProps('title')}
              className="bg-stone-800 border-stone-600 text-white"
            />
            {formik.touched.title && formik.errors.title && (
              <p className="text-red-400 text-xs mt-1">{formik.errors.title}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-stone-300 text-sm">Description</Label>
            <textarea
              {...formik.getFieldProps('description')}
              rows={3}
              className="w-full bg-stone-800 border border-stone-600 text-white rounded-md px-3 py-2 text-sm resize-none"
            />
            {formik.touched.description && formik.errors.description && (
              <p className="text-red-400 text-xs mt-1">{formik.errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div className="space-y-1.5">
              <Label className="text-stone-300 text-sm">Status</Label>
              <select
                {...formik.getFieldProps('status')}
                className="w-full bg-stone-800 border border-stone-600 text-white rounded-md px-3 py-2 text-sm"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {formik.touched.status && formik.errors.status && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.status}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-stone-300 text-sm">Due Date</Label>
              <Input
                type="date"
                min={minDate}
                {...formik.getFieldProps('dueDate')}
                className="bg-stone-800 border-stone-600 text-white [color-scheme:dark]"
              />
              { formik.errors.dueDate && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.dueDate}</p>
              )}
            </div>

          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button type="button" onClick={handleClose} className="cursor-pointer py-4 sm:flex-1">
              Cancel
            </Button>

            <Button type="submit" className="py-4 sm:flex-1 cursor-pointer bg-orange-500 text-white">
              {creating || updating
                ? (isEditing ? 'Updating...' : 'Creating...')
                : (isEditing ? 'Update Task' : 'Create Task')}
            </Button>
          </div>

        </form>
      </DialogContent>
    </Dialog>
  )
}

export default TaskModal