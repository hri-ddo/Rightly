import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useRealtimeSocket } from '../hooks/useRealtimeSocket'
import { schedulingService } from '../services/schedulingService'
import type { MeetingResponse } from '../types/api'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { LoadingBlock } from '../components/ui/PageStates'

function CallScreen() {
  const { meetingId } = useParams()
  const [meeting, setMeeting] = useState<MeetingResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [audioOnly, setAudioOnly] = useState(false)
  const [joined, setJoined] = useState(false)
  const [remoteReady, setRemoteReady] = useState(false)
  const localVideo = useRef<HTMLVideoElement>(null)
  const remoteVideo = useRef<HTMLVideoElement>(null)
  const peer = useRef<RTCPeerConnection | null>(null)
  const preparing = useRef<Promise<RTCPeerConnection> | null>(null)
  const localStream = useRef<MediaStream | null>(null)
  const role = useRef<'requester' | 'professional' | null>(null)
  const offered = useRef(false)
  const pendingIce = useRef<RTCIceCandidateInit[]>([])
  const sendRef = useRef<(payload: object) => boolean>(() => false)

  const load = useCallback(async () => {
    if (!meetingId) return
    setLoading(true)
    setError(null)
    try {
      setMeeting(await schedulingService.meeting(meetingId))
    } catch (err: unknown) {
      setError(formatApiError(err))
    } finally {
      setLoading(false)
    }
  }, [meetingId])

  useEffect(() => {
    void load()
  }, [load])

  const ensurePeer = useCallback(() => {
    if (!preparing.current) {
      preparing.current = (async () => {
        const connection = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
        peer.current = connection
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        localStream.current = stream
        if (localVideo.current) localVideo.current.srcObject = stream
        stream.getTracks().forEach((track) => connection.addTrack(track, stream))
        connection.ontrack = (event) => {
          const [remote] = event.streams
          if (remoteVideo.current && remote) remoteVideo.current.srcObject = remote
          setRemoteReady(true)
        }
        connection.onicecandidate = (event) => {
          if (!event.candidate || !meetingId) return
          sendRef.current({
            type: 'ice-candidate',
            meetingId,
            candidate: JSON.stringify(event.candidate.toJSON()),
          })
        }
        return connection
      })()
    }
    return preparing.current
  }, [meetingId])

  const sendOffer = useCallback(async () => {
    if (offered.current || role.current !== 'requester' || !meetingId) return
    offered.current = true
    const connection = await ensurePeer()
    const offer = await connection.createOffer()
    await connection.setLocalDescription(offer)
    sendRef.current({ type: 'offer', meetingId, sdp: offer.sdp ?? '' })
  }, [ensurePeer, meetingId])

  const flushIce = useCallback(async (connection: RTCPeerConnection) => {
    const queued = pendingIce.current.splice(0)
    for (const candidate of queued) {
      await connection.addIceCandidate(candidate)
    }
  }, [])

  const onSignal = useCallback(
    (payload: Record<string, unknown>) => {
      if (payload.meetingId && payload.meetingId !== meetingId) return
      void (async () => {
        try {
          if (payload.type === 'joined') {
            role.current = payload.role === 'professional' ? 'professional' : 'requester'
            setJoined(true)
            await ensurePeer()
            if (payload.peerPresent === true) await sendOffer()
            return
          }
          if (payload.type === 'peer-ready') {
            await sendOffer()
            return
          }
          if (payload.type === 'peer-offline') {
            setError('The other person is not in the room yet. Leave this page open.')
            return
          }
          if (payload.type === 'error' && typeof payload.message === 'string') {
            setError(payload.message)
            return
          }
          const connection = await ensurePeer()
          if (payload.type === 'offer' && typeof payload.sdp === 'string') {
            await connection.setRemoteDescription({ type: 'offer', sdp: payload.sdp })
            await flushIce(connection)
            const answer = await connection.createAnswer()
            await connection.setLocalDescription(answer)
            sendRef.current({ type: 'answer', meetingId, sdp: answer.sdp ?? '' })
            return
          }
          if (payload.type === 'answer' && typeof payload.sdp === 'string') {
            await connection.setRemoteDescription({ type: 'answer', sdp: payload.sdp })
            await flushIce(connection)
            return
          }
          if (payload.type === 'ice-candidate' && typeof payload.candidate === 'string') {
            const candidate = JSON.parse(payload.candidate) as RTCIceCandidateInit
            if (!connection.remoteDescription) {
              pendingIce.current.push(candidate)
            } else {
              await connection.addIceCandidate(candidate)
            }
            return
          }
          if (payload.type === 'hangup') {
            setRemoteReady(false)
          }
        } catch (err: unknown) {
          setError(err instanceof Error ? err.message : 'The call could not connect')
        }
      })()
    },
    [ensurePeer, flushIce, meetingId, sendOffer],
  )

  const send = useRealtimeSocket('/ws/call', Boolean(meeting && meeting.status === 'ACCEPTED' && meetingId), onSignal)

  useEffect(() => {
    sendRef.current = send
  }, [send])

  useEffect(() => {
    if (!meetingId || meeting?.status !== 'ACCEPTED') return
    const timer = window.setInterval(() => {
      if (sendRef.current({ type: 'join', meetingId })) {
        window.clearInterval(timer)
      }
    }, 300)
    return () => window.clearInterval(timer)
  }, [meeting?.status, meetingId])

  useEffect(() => {
    return () => {
      localStream.current?.getTracks().forEach((track) => track.stop())
      peer.current?.close()
    }
  }, [])

  const toggleAudioOnly = () => {
    const next = !audioOnly
    setAudioOnly(next)
    localStream.current?.getVideoTracks().forEach((track) => {
      track.enabled = !next
    })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-12">
      <Link to="/threads" className="text-sm text-on-surface-variant underline-offset-2 hover:underline">
        Back to messages
      </Link>
      <h1 className="mt-3 font-display text-3xl text-ink">Call room</h1>
      {meeting ? (
        <p className="mt-2 text-sm text-on-surface-variant">
          {meeting.professionalName} and {meeting.requesterName}
          {meeting.roomCode ? ` · room ${meeting.roomCode}` : ''}
          {meeting.startDhaka ? ` · ${new Date(meeting.startDhaka).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}` : ''}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-8">
          <LoadingBlock label="Loading the call" />
        </div>
      ) : null}
      {error ? (
        <div className="mt-6">
          <Alert variant="error">{error}</Alert>
        </div>
      ) : null}
      {!loading && meeting && meeting.status !== 'ACCEPTED' ? (
        <p className="mt-8 max-w-xl text-sm text-on-surface-variant">
          This call opens after the request is accepted. The current status is {meeting.status.toLowerCase()}.
        </p>
      ) : null}

      {meeting?.status === 'ACCEPTED' ? (
        <>
          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.6fr)]">
            <video
              ref={remoteVideo}
              autoPlay
              playsInline
              className="aspect-video w-full bg-obsidian object-cover"
              aria-label="Other person"
            />
            <video
              ref={localVideo}
              autoPlay
              muted
              playsInline
              className={`aspect-video w-full bg-inverse-surface object-cover ${audioOnly ? 'opacity-40' : ''}`}
              aria-label="You"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button type="button" variant={audioOnly ? 'secondary' : 'outline'} onClick={toggleAudioOnly} aria-pressed={audioOnly}>
              {audioOnly ? 'Camera off' : 'Audio only'}
            </Button>
            <p className="text-sm text-on-surface-variant">
              {joined ? (remoteReady ? 'Connected' : 'Waiting for the other person') : 'Joining the room'}
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}

export function CallView() {
  return (
    <RequireAuth>
      <CallScreen />
    </RequireAuth>
  )
}
