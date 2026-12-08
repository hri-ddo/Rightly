import { useCallback, useEffect, useRef } from 'react'
import { realtimeUrl } from '../services/messagingService'

export function useRealtimeSocket(
  path: '/ws/chat' | '/ws/call',
  enabled: boolean,
  onMessage: (payload: Record<string, unknown>) => void,
) {
  const onMessageRef = useRef(onMessage)
  const socketRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    if (!enabled) return
    const socket = new WebSocket(realtimeUrl(path))
    socketRef.current = socket
    const beat = window.setInterval(() => {
      if (socket.readyState === WebSocket.OPEN && path === '/ws/chat') {
        socket.send(JSON.stringify({ type: 'heartbeat' }))
      }
    }, 25_000)
    socket.onmessage = (event) => {
      try {
        onMessageRef.current(JSON.parse(String(event.data)) as Record<string, unknown>)
      } catch {
        // A non-JSON frame is ignored. The next frame still arrives.
      }
    }
    return () => {
      window.clearInterval(beat)
      socketRef.current = null
      socket.close()
    }
  }, [enabled, path])

  return useCallback((payload: object) => {
    const socket = socketRef.current
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload))
      return true
    }
    return false
  }, [])
}
