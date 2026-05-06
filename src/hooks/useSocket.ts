import { useEffect } from 'react'
import { useAppSelector } from './useRedux'
import { connectSocket, disconnectSocket } from '../socket/socketClient'

export const useSocket = (): void => {
  const token = useAppSelector((state) => state.auth.token)

  useEffect(() => {
    if (token) {
      connectSocket(token)
    } else {
      disconnectSocket()
    }
  }, [token])
}