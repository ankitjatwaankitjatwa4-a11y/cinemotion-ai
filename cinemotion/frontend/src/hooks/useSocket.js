import { useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'
import { useGenerationStore } from '../store/generationStore'
import toast from 'react-hot-toast'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || ''

let socketInstance = null

function getSocket() {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      transports: ['websocket', 'polling'],
    })
  }
  return socketInstance
}

/**
 * useSocket — manages a shared Socket.IO connection.
 * Subscribes to job progress events and syncs state to the generation store.
 */
export function useSocket() {
  const socket = useRef(getSocket())
  const { updateProgress, finishGeneration, setError, currentJobId } =
    useGenerationStore()

  useEffect(() => {
    const s = socket.current
    if (!s.connected) s.connect()

    s.on('connect', () => {
      console.log('[Socket] Connected:', s.id)
      if (currentJobId) s.emit('subscribe:job', currentJobId)
    })

    s.on('disconnect', (reason) => {
      console.warn('[Socket] Disconnected:', reason)
    })

    s.on('job:progress', ({ jobId, progress, stage }) => {
      updateProgress(progress, stage)
    })

    s.on('job:completed', ({ jobId, outputUrl }) => {
      finishGeneration(outputUrl, jobId)
      toast.success('🎬 Video generated successfully!')
    })

    s.on('job:failed', ({ jobId, error }) => {
      setError(error)
      toast.error(`Generation failed: ${error}`)
    })

    return () => {
      s.off('connect')
      s.off('disconnect')
      s.off('job:progress')
      s.off('job:completed')
      s.off('job:failed')
    }
  }, [currentJobId])

  const subscribeToJob = useCallback((jobId) => {
    socket.current.emit('subscribe:job', jobId)
  }, [])

  const unsubscribeFromJob = useCallback((jobId) => {
    socket.current.emit('unsubscribe:job', jobId)
  }, [])

  return { socket: socket.current, subscribeToJob, unsubscribeFromJob }
}

export default useSocket
