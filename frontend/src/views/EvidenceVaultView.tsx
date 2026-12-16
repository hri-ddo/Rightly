import { useCallback, useRef, useState } from 'react'
import { CHUNK_BYTES, evidenceService } from '../services/evidenceService'
import { encryptEvidence, sha256Hex } from '../utils/evidenceCrypto'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { RequireVerified } from '../components/RequireVerified'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { ErrorState, LoadingBlock } from '../components/ui/PageStates'
import { useAsyncResource } from '../hooks/useAsyncResource'

function VaultPanel() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const loadItems = useCallback(() => evidenceService.list(), [])
  const items = useAsyncResource(loadItems)

  const uploadEncrypted = async (fileName: string, plain: ArrayBuffer) => {
    setUploading(true)
    setError(null)
    setNotice(null)
    try {
      const cipher = await encryptEvidence(plain)
      const sha256 = await sha256Hex(cipher)
      const partCount = Math.max(1, Math.ceil(cipher.byteLength / CHUNK_BYTES))
      const init = await evidenceService.initUpload({
        fileName,
        sizeBytes: cipher.byteLength,
        sha256,
        clientTimestamp: new Date().toISOString(),
        partCount,
      })

      for (const part of init.parts) {
        const start = (part.partNumber - 1) * CHUNK_BYTES
        const end = Math.min(start + CHUNK_BYTES, cipher.byteLength)
        const slice = cipher.slice(start, end)
        setProgress(`Uploading part ${part.partNumber} of ${partCount}`)
        await evidenceService.uploadPart(init.uploadId, part.partNumber, slice)
      }

      await evidenceService.complete(init.uploadId)
      setNotice('Evidence encrypted in your browser and stored as ciphertext only.')
      items.retry()
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setUploading(false)
      setProgress(null)
    }
  }

  const onFile = async (file: File) => {
    const plain = await file.arrayBuffer()
    await uploadEncrypted(file.name, plain)
  }

  const startRecording = async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const plain = await blob.arrayBuffer()
        await uploadEncrypted(`recording-${Date.now()}.webm`, plain)
      }
      recorderRef.current = recorder
      recorder.start()
      setRecording(true)
    } catch {
      setError('Microphone access is required to record audio evidence.')
    }
  }

  const stopRecording = () => {
    recorderRef.current?.stop()
    setRecording(false)
  }

  const formatBytes = (n: number) => {
    if (n < 1024) return `${n} B`
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
    return `${(n / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="w-full pb-16">
      <header className="mx-auto max-w-2xl px-4 pt-10 lg:px-8">
        <h1 className="font-display text-3xl text-ink lg:text-4xl">Evidence vault</h1>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
          Files are encrypted with AES-GCM in this browser session. The encryption key stays in session storage; the
          server only receives ciphertext.
        </p>
      </header>

      <div className="mx-auto mt-8 max-w-2xl space-y-6 px-4 lg:px-8">
        {notice ? <Alert>{notice}</Alert> : null}
        {error ? <Alert variant="error">{error}</Alert> : null}
        {progress ? <p className="text-sm text-on-surface-variant">{progress}</p> : null}

        <section className="rounded-default border border-outline-variant bg-surface-container-low p-5">
          <h2 className="font-display text-lg text-on-surface">Add evidence</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <input
              ref={fileInputRef}
              type="file"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void onFile(file)
                e.target.value = ''
              }}
            />
            <Button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              Choose file
            </Button>
            {!recording ? (
              <Button type="button" variant="outline" disabled={uploading} onClick={startRecording}>
                Record audio
              </Button>
            ) : (
              <Button type="button" variant="danger" onClick={stopRecording}>
                Stop recording
              </Button>
            )}
          </div>
        </section>

        <section className="rounded-default border border-outline-variant bg-surface-container-lowest p-5">
          <h2 className="font-display text-lg text-on-surface">Your vault</h2>
          {items.loading ? <LoadingBlock label="Loading evidence" /> : null}
          {items.error ? <ErrorState message={items.error} onRetry={items.retry} /> : null}
          <ul className="mt-4 divide-y divide-outline-variant/50">
            {(items.data ?? []).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-semibold text-on-surface">{item.fileName}</p>
                  <p className="text-xs text-on-surface-variant">
                    {formatBytes(item.sizeBytes)} · SHA-256 {item.sha256.slice(0, 12)}… ·{' '}
                    {new Date(item.clientTimestamp).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })}
                  </p>
                </div>
              </li>
            ))}
            {(items.data ?? []).length === 0 && !items.loading ? (
              <li className="py-4 text-sm text-on-surface-variant">No evidence uploaded yet.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  )
}

export function EvidenceVaultView() {
  return (
    <RequireAuth>
      <RequireVerified>
        <VaultPanel />
      </RequireVerified>
    </RequireAuth>
  )
}