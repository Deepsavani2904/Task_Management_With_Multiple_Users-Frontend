import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface DeleteConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  isLoading?: boolean
  title?: string
  description?: string
}

const DeleteConfirmModal = ({
  open,
  onClose,
  onConfirm,
  isLoading,
  title = 'Confirm Delete',
  description = 'This action cannot be undone.',
}: DeleteConfirmModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-stone-900 border-stone-700 text-white max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-white">{title}</DialogTitle>
        </DialogHeader>
        <p className="text-stone-400 text-sm">{description}</p>
        <div className="flex gap-3 mt-2">
          <Button onClick={onClose} className="flex-1 border-stone-600 text-white cursor-pointer">
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isLoading} className="flex-1 bg-red-500 hover:bg-red-400 text-white cursor-pointer">
            {isLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteConfirmModal