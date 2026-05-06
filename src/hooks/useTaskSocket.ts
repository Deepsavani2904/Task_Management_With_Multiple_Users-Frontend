// import { useEffect, useCallback } from 'react'
// import { useDispatch } from 'react-redux'
// import { getSocket } from '../socket/socketClient'
// import { apiSlice } from '../redux/api/apiSlice'

// export const useTaskSocket = (taskId: number): void => {
//   const dispatch = useDispatch()

//   const invalidateComments = useCallback(() => {
//     dispatch(apiSlice.util.invalidateTags([{ type: 'Comment', id: taskId }]))
//   }, [dispatch, taskId])

//   const invalidateFiles = useCallback(() => {
//     dispatch(apiSlice.util.invalidateTags([{ type: 'File', id: taskId }]))
//   }, [dispatch, taskId])

//   useEffect(() => {
//     const socket = getSocket()

//     const joinAndListen = () => {
//       socket.emit('join:task', taskId)
//       socket.on('comment:added',   invalidateComments)
//       socket.on('comment:updated', invalidateComments)
//       socket.on('comment:deleted', invalidateComments)
//       socket.on('file:uploaded',   invalidateFiles)
//       socket.on('file:updated',    invalidateFiles)
//       socket.on('file:deleted',    invalidateFiles)
//     }

//     const cleanup = () => {
//       socket.emit('leave:task', taskId)
//       socket.off('comment:added',   invalidateComments)
//       socket.off('comment:updated', invalidateComments)
//       socket.off('comment:deleted', invalidateComments)
//       socket.off('file:uploaded',   invalidateFiles)
//       socket.off('file:updated',    invalidateFiles)
//       socket.off('file:deleted',    invalidateFiles)
//     }

//     if (socket.connected) {
//       joinAndListen()
//     } else {
//       socket.once('connect', joinAndListen)
//     }

//     return () => {
//       socket.off('connect', joinAndListen)
//       cleanup()
//     }
//   }, [taskId, invalidateComments, invalidateFiles])
// }


// import { useEffect, useCallback } from 'react'
// import { useDispatch } from 'react-redux'
// import { getSocket } from '../socket/socketClient'
// import { apiSlice } from '../redux/api/apiSlice'

// export const useTaskSocket = (taskId: number): void => {
//   const dispatch = useDispatch()

//   const invalidateComments = useCallback(() => {
//     dispatch(apiSlice.util.invalidateTags([{ type: 'Comment', id: taskId }]))
//   }, [dispatch, taskId])

//   const invalidateFiles = useCallback(() => {
//     dispatch(apiSlice.util.invalidateTags([{ type: 'File', id: taskId }]))
//   }, [dispatch, taskId])

//   useEffect(() => {
//     const socket = getSocket()

//     const joinRoom = () => {
//       socket.emit('join:task', taskId)
//     }

//     const attachListeners = () => {
//       socket.on('comment:added',   invalidateComments)
//       socket.on('comment:updated', invalidateComments)
//       socket.on('comment:deleted', invalidateComments)
//       socket.on('file:uploaded',   invalidateFiles)
//       socket.on('file:updated',    invalidateFiles)
//       socket.on('file:deleted',    invalidateFiles)
//     }

//     const detachListeners = () => {
//       socket.off('comment:added',   invalidateComments)
//       socket.off('comment:updated', invalidateComments)
//       socket.off('comment:deleted', invalidateComments)
//       socket.off('file:uploaded',   invalidateFiles)
//       socket.off('file:updated',    invalidateFiles)
//       socket.off('file:deleted',    invalidateFiles)
//     }

//     const onConnect = () => {

//       joinRoom()
//     }


//     attachListeners()


//     socket.on('connect', onConnect)

//     if (socket.connected) {
   
//       joinRoom()
//     }


//     return () => {
//       socket.off('connect', onConnect)
//       socket.emit('leave:task', taskId)
//       detachListeners()
//     }
//   }, [taskId, invalidateComments, invalidateFiles])
// }


import { useEffect, useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { getSocket } from '../socket/socketClient'
import { apiSlice } from '../redux/api/apiSlice'

export const useTaskSocket = (taskId: number): void => {
  const dispatch = useDispatch()

  const invalidateComments = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags([{ type: 'Comment', id: taskId }]))
  }, [dispatch, taskId])

  const invalidateFiles = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags([{ type: 'File', id: taskId }]))
  }, [dispatch, taskId])

  useEffect(() => {
    const socket = getSocket()

    const joinRoom = () => {
      socket.emit('join:task', taskId)
    }

    const attachListeners = () => {
      // Always detach first to avoid duplicates before re-attaching
      socket.off('comment:added',   invalidateComments)
      socket.off('comment:updated', invalidateComments)
      socket.off('comment:deleted', invalidateComments)
      socket.off('file:uploaded',   invalidateFiles)
      socket.off('file:updated',    invalidateFiles)
      socket.off('file:deleted',    invalidateFiles)

      socket.on('comment:added',   invalidateComments)
      socket.on('comment:updated', invalidateComments)
      socket.on('comment:deleted', invalidateComments)
      socket.on('file:uploaded',   invalidateFiles)
      socket.on('file:updated',    invalidateFiles)
      socket.on('file:deleted',    invalidateFiles)
    }

    const detachListeners = () => {
      socket.off('comment:added',   invalidateComments)
      socket.off('comment:updated', invalidateComments)
      socket.off('comment:deleted', invalidateComments)
      socket.off('file:uploaded',   invalidateFiles)
      socket.off('file:updated',    invalidateFiles)
      socket.off('file:deleted',    invalidateFiles)
    }

    const onConnect = () => {
      joinRoom()
      attachListeners()
    }

  
    socket.on('connect', onConnect)

    if (socket.connected) {
      
      joinRoom()
      attachListeners()
    }
  

    return () => {
      socket.off('connect', onConnect)
      socket.emit('leave:task', taskId)
      detachListeners()
    }
  }, [taskId, invalidateComments, invalidateFiles])
}