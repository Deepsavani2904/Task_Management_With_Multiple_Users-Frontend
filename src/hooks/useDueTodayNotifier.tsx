import { useEffect } from 'react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { getSocket } from '../socket/socketClient'
import { useAppSelector } from './useRedux'

export const useDueTodayNotifier = (): void => {
  const token = useAppSelector((state) => state.auth.token)
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) return

    const socket = getSocket()

    const handleDueToday = (data: { taskId: number; title: string; message: string }) => {
      toast.warning(`⚠️ Due Today`, {
        description: data.message,
        duration: Infinity,
        action: {
          label: 'View Task',
          onClick: () => navigate(`/task/${data.taskId}`),
        },
      })
    }

    socket.off('due:today', handleDueToday)
    socket.on('due:today', handleDueToday)

    return () => {
      socket.off('due:today', handleDueToday)
    }
  }, [token, navigate])
}