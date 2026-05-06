import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export const getSocket = (): Socket => {
  if (!socket) {
    const url =
      import.meta.env.VITE_SOCKET_URL ||
      (import.meta.env.VITE_API_URL as string)?.replace('/api/v1', '') ||
      'http://localhost:8000'

    socket = io(url, {
      autoConnect: false,
      withCredentials: true,
    })
  }
  return socket
}

export const connectSocket = (token: string): Socket => {
  const s = getSocket()
  s.auth = { token }
  if (!s.connected) s.connect()
  return s
}

export const disconnectSocket = (): void => {
  if (socket) socket.disconnect()
 
}