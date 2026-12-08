import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { profileService } from '../services/profileService'
import { schedulingService } from '../services/schedulingService'
import { useAuth } from '../context/AuthContext'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input, Label, TextArea } from '../components/ui/Input'

function ProfileEditForm() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState(user?.fullName ?? '')
  const [district, setDistrict] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [feeBdt, setFeeBdt] = useState(0)
  const [languages, setLanguages] = useState('Bangla, English')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  if (user && user.role === 'USER') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="font-display text-xl">Professional profiles are for lawyers and psychiatrists only.</p>
        <Button type="button" className="mt-4" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </div>
    )
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSuccess(false)
    setLoading(true)
    try {
      await profileService.updateMe({
        displayName: displayName.trim(),
        district: district.trim(),
        specialty: specialty.trim(),
        feeBdt,
        languages: languages.trim(),
        bio: bio.trim() || undefined,
      })
      setSuccess(true)
    } catch (err: unknown) {
      setError(formatApiError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 lg:px-12">
      <h1 className="font-display text-3xl text-on-surface">Edit directory profile</h1>
      <p className="mt-2 text-sm text-on-surface-variant">
        This information appears in the public directory after you are verified.
      </p>

      {error ? (
        <div className="mt-6">
          <Alert variant="error">{error}</Alert>
        </div>
      ) : null}
      {success ? (
        <div className="mt-6">
          <Alert>Profile saved.</Alert>
        </div>
      ) : null}

      <form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
        <div>
          <Label htmlFor="displayName">Display name</Label>
          <Input id="displayName" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="district">District</Label>
          <Input id="district" required value={district} onChange={(e) => setDistrict(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="specialty">Specialty</Label>
          <Input id="specialty" required value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="fee">Consultation fee (BDT)</Label>
          <Input
            id="fee"
            type="number"
            min={0}
            required
            value={feeBdt}
            onChange={(e) => setFeeBdt(Number(e.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="languages">Languages</Label>
          <Input id="languages" required value={languages} onChange={(e) => setLanguages(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="bio">Bio (optional)</Label>
          <TextArea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Saving…' : 'Save profile'}
        </Button>
      </form>
      <HoursEditor />
    </div>
  )
}

export function ProfileEditView() {
  return (
    <RequireAuth>
      <ProfileEditForm />
    </RequireAuth>
  )
}

type DraftSlot = { key: string; date: string; start: string; end: string }

function HoursEditor() {
  const [rows, setRows] = useState<DraftSlot[]>([])
  const [booked, setBooked] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let cancelled = false
    schedulingService
      .mine()
      .then((slots) => {
        if (cancelled) return
        setBooked(slots.filter((slot) => slot.booked).map((slot) => slot.startDhaka))
        setRows(
          slots
            .filter((slot) => !slot.booked)
            .map((slot) => ({
              key: slot.id,
              date: slot.startDhaka.slice(0, 10),
              start: slot.startDhaka.slice(11, 16),
              end: slot.endDhaka.slice(11, 16),
            })),
        )
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(formatApiError(err))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const save = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await schedulingService.replaceMine(
        rows
          .filter((row) => row.date && row.start && row.end)
          .map((row) => ({
            start: `${row.date}T${row.start}:00`,
            end: `${row.date}T${row.end}:00`,
          })),
      )
      setSaved(true)
    } catch (err: unknown) {
      setError(formatApiError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="mt-12 border-t border-parchment-border pt-8" onSubmit={(event) => void save(event)}>
      <h2 className="font-display text-2xl text-ink">Hours in Bangladesh</h2>
      <p className="mt-2 text-sm text-on-surface-variant">
        These times are Asia/Dhaka. Booked hours stay on the calendar until the meeting is declined.
      </p>
      {error ? (
        <div className="mt-4">
          <Alert variant="error">{error}</Alert>
        </div>
      ) : null}
      {saved ? (
        <div className="mt-4">
          <Alert>Hours saved.</Alert>
        </div>
      ) : null}
      {loading ? <p className="mt-4 text-sm text-on-surface-variant">Loading hours…</p> : null}
      {booked.length > 0 ? (
        <ul className="mt-4 space-y-1 text-sm text-on-surface-variant">
          {booked.map((when) => (
            <li key={when}>Booked · {new Date(when).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}</li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.key} className="grid grid-cols-1 gap-2 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
            <Input
              type="date"
              aria-label="Date"
              value={row.date}
              onChange={(event) =>
                setRows((current) => current.map((item) => (item.key === row.key ? { ...item, date: event.target.value } : item)))
              }
              required
            />
            <Input
              type="time"
              aria-label="Start"
              value={row.start}
              onChange={(event) =>
                setRows((current) => current.map((item) => (item.key === row.key ? { ...item, start: event.target.value } : item)))
              }
              required
            />
            <Input
              type="time"
              aria-label="End"
              value={row.end}
              onChange={(event) =>
                setRows((current) => current.map((item) => (item.key === row.key ? { ...item, end: event.target.value } : item)))
              }
              required
            />
            <Button
              variant="outline"
              onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() =>
            setRows((current) => [...current, { key: crypto.randomUUID(), date: '', start: '10:00', end: '11:00' }])
          }
        >
          Add an hour
        </Button>
        <Button type="submit" disabled={saving || loading}>
          {saving ? 'Saving…' : 'Save hours'}
        </Button>
      </div>
    </form>
  )
}