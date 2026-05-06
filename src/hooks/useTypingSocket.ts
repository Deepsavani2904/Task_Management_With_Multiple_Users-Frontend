// import { useEffect, useRef, useCallback, useState } from 'react'
// import { getSocket } from '../socket/socketClient'

// interface UseTypingSocketReturn {
//   typingUsers: number[]
//   emitTypingStart: () => void
//   emitTypingStop: () => void
// }

// export const useTypingSocket = (
//   taskId: number,
//   currentUserId: number
// ): UseTypingSocketReturn => {
//   const [typingUsers, setTypingUsers] = useState<number[]>([])
//   const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
//   const isTypingRef = useRef(false)

//   useEffect(() => {
//     const socket = getSocket()

//     const onUserTyping = ({ userId }: { userId: number }) => {
//       if (userId === currentUserId) return
//       setTypingUsers((prev) => prev.includes(userId) ? prev : [...prev, userId])
//     }

//     const onUserStoppedTyping = ({ userId }: { userId: number }) => {
//       setTypingUsers((prev) => prev.filter((id) => id !== userId))
//     }

//     const registerListeners = () => {
//       socket.on('user:typing', onUserTyping)
//       socket.on('user:stopped-typing', onUserStoppedTyping)
//     }

//     // Wait for connection just like useTaskSocket does
//     if (socket.connected) {
//       registerListeners()
//     } else {
//       socket.once('connect', registerListeners)
//     }

//     return () => {
//       socket.off('connect', registerListeners)
//       socket.off('user:typing', onUserTyping)
//       socket.off('user:stopped-typing', onUserStoppedTyping)
//     }
//   }, [taskId, currentUserId])

//   const emitTypingStart = useCallback(() => {
//     const socket = getSocket()
//     if (!socket.connected) return
//     if (!isTypingRef.current) {
//       isTypingRef.current = true
//       socket.emit('typing:start', { taskId })
//     }
//     if (typingTimeout.current) clearTimeout(typingTimeout.current)
//     typingTimeout.current = setTimeout(() => {
//       isTypingRef.current = false
//       socket.emit('typing:stop', { taskId })
//     }, 2000)
//   }, [taskId])

//   const emitTypingStop = useCallback(() => {
//     const socket = getSocket()
//     if (!socket.connected) return
//     if (typingTimeout.current) clearTimeout(typingTimeout.current)
//     if (isTypingRef.current) {
//       isTypingRef.current = false
//       socket.emit('typing:stop', { taskId })
//     }
//   }, [taskId])

//   return { typingUsers, emitTypingStart, emitTypingStop }
// }


// import { useEffect, useRef, useCallback, useState } from 'react'
// import { getSocket } from '../socket/socketClient'

// interface UseTypingSocketReturn {
//   typingUsers: number[]
//   emitTypingStart: () => void
//   emitTypingStop: () => void
// }

// export const useTypingSocket = (
//   taskId: number,
//   currentUserId: number
// ): UseTypingSocketReturn => {
//   const [typingUsers, setTypingUsers] = useState<number[]>([])
//   const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
//   const isTypingRef = useRef(false)

//   useEffect(() => {
//     const socket = getSocket()

//     const onUserTyping = ({ userId }: { userId: number }) => {
//       if (userId === currentUserId) return
//       setTypingUsers((prev) => prev.includes(userId) ? prev : [...prev, userId])
//     }

//     const onUserStoppedTyping = ({ userId }: { userId: number }) => {
//       setTypingUsers((prev) => prev.filter((id) => id !== userId))
//     }

//     socket.on('user:typing', onUserTyping)
//     socket.on('user:stopped-typing', onUserStoppedTyping)

//     return () => {
//       socket.off('user:typing', onUserTyping)
//       socket.off('user:stopped-typing', onUserStoppedTyping)
//     }
//   }, [taskId, currentUserId])

//   const emitTypingStart = useCallback(() => {
//     const socket = getSocket()
//     if (!socket.connected) return
//     if (!isTypingRef.current) {
//       isTypingRef.current = true
//       socket.emit('typing:start', { taskId })
//     }
//     if (typingTimeout.current) clearTimeout(typingTimeout.current)
//     typingTimeout.current = setTimeout(() => {
//       isTypingRef.current = false
//       socket.emit('typing:stop', { taskId })
//     }, 2000)
//   }, [taskId])

//   const emitTypingStop = useCallback(() => {
//     const socket = getSocket()
//     if (!socket.connected) return
//     if (typingTimeout.current) clearTimeout(typingTimeout.current)
//     if (isTypingRef.current) {
//       isTypingRef.current = false
//       socket.emit('typing:stop', { taskId })
//     }
//   }, [taskId])

//   return { typingUsers, emitTypingStart, emitTypingStop }
// }


import { useEffect, useRef, useCallback, useState } from 'react'
import { getSocket } from '../socket/socketClient'

interface UseTypingSocketReturn {
  typingUsers: number[]
  emitTypingStart: () => void
  emitTypingStop: () => void
}

export const useTypingSocket = (
  taskId: number,
  currentUserId: number
): UseTypingSocketReturn => {
  const [typingUsers, setTypingUsers] = useState<number[]>([])
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isTypingRef = useRef(false)

  useEffect(() => {
    const socket = getSocket()

    const onUserTyping = ({ userId }: { userId: number }) => {
      if (userId === currentUserId) return
      setTypingUsers((prev) => prev.includes(userId) ? prev : [...prev, userId])
    }

    const onUserStoppedTyping = ({ userId }: { userId: number }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== userId))
    }

    const attachListeners = () => {
      socket.off('user:typing', onUserTyping)
      socket.off('user:stopped-typing', onUserStoppedTyping)
      socket.on('user:typing', onUserTyping)
      socket.on('user:stopped-typing', onUserStoppedTyping)
    }

    const onConnect = () => {
      attachListeners()
    }

    socket.on('connect', onConnect)

    if (socket.connected) {
      attachListeners()
    }

    return () => {
      socket.off('connect', onConnect)
      socket.off('user:typing', onUserTyping)
      socket.off('user:stopped-typing', onUserStoppedTyping)
    }
  }, [taskId, currentUserId])

  const emitTypingStart = useCallback(() => {
    const socket = getSocket()
    if (!socket.connected) return
    if (!isTypingRef.current) {
      isTypingRef.current = true
      socket.emit('typing:start', { taskId })
    }
    if (typingTimeout.current) clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => {
      isTypingRef.current = false
      socket.emit('typing:stop', { taskId })
    }, 2000)
  }, [taskId])

  const emitTypingStop = useCallback(() => {
    const socket = getSocket()
    if (!socket.connected) return
    if (typingTimeout.current) clearTimeout(typingTimeout.current)
    if (isTypingRef.current) {
      isTypingRef.current = false
      socket.emit('typing:stop', { taskId })
    }
  }, [taskId])

  return { typingUsers, emitTypingStart, emitTypingStop }
}