import { useCallback, useState, type FormEvent } from 'react'
import { safetyService } from '../services/safetyService'
import { formatApiError } from '../utils/formatError'
import { RequireAuth } from '../components/RequireAuth'
import { RequireVerified } from '../components/RequireVerified'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input, Label } from '../components/ui/Input'
import { ErrorState, LoadingBlock } from '../components/ui/PageStates'
import { useAsyncResource } from '../hooks/useAsyncResource'

function SosPanel() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [typedAddress, setTypedAddress] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const loadContacts = useCallback(() => safetyService.listContacts(), [])
  const contacts = useAsyncResource(loadContacts)

  const onAdd = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await safetyService.addContact({ name: name.trim(), phone: phone.trim() })
      setName('')
      setPhone('')
      contacts.retry()
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusy(false)
    }
  }

  const onRemove = async (id: string) => {
    setError(null)
    try {
      await safetyService.removeContact(id)
      contacts.retry()
    } catch (err) {
      setError(formatApiError(err))
    }
  }

  const onSos = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const position = await new Promise<GeolocationPosition | null>((resolve) => {
        if (!navigator.geolocation) {
          resolve(null)
          return
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(pos),
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 12000 },
        )
      })

      if (position) {
        await safetyService.sendSos({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          typedAddress: typedAddress.trim() || null,
        })
      } else {
        const address = typedAddress.trim()
        if (!address) {
          setError('Location unavailable. Type your address below, then tap SOS again.')
          return
        }
        await safetyService.sendSos({ typedAddress: address })
      }
      setNotice('SOS sent. Trusted contacts receive an SMS with your location or address.')
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="w-full pb-16">
      <header className="mx-auto max-w-2xl px-4 pt-10 lg:px-8">
        <h1 className="font-display text-3xl text-ink lg:text-4xl">Emergency SOS</h1>
        <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
          One tap alerts every trusted contact by SMS. If GPS is blocked, your typed address is sent instead.
        </p>
        <p className="mt-4">
          <a
            href="tel:999"
            className="inline-flex items-center gap-2 rounded-default bg-error px-4 py-2.5 text-sm font-semibold text-on-error"
          >
            Call 999 now
          </a>
        </p>
      </header>

      <div className="mx-auto mt-8 max-w-2xl space-y-6 px-4 lg:px-8">
        {notice ? <Alert>{notice}</Alert> : null}
        {error ? <Alert variant="error">{error}</Alert> : null}

        <section className="rounded-default border border-outline-variant bg-surface-container-low p-5">
          <h2 className="font-display text-lg text-on-surface">Trusted contacts</h2>
          {contacts.loading ? <LoadingBlock label="Loading contacts" /> : null}
          {contacts.error ? <ErrorState message={contacts.error} onRetry={contacts.retry} /> : null}
          <ul className="mt-4 space-y-2">
            {(contacts.data ?? []).map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-default bg-surface-container-lowest px-3 py-2"
              >
                <div>
                  <p className="text-sm font-semibold text-on-surface">{c.name}</p>
                  <p className="text-xs text-on-surface-variant">{c.phone}</p>
                </div>
                <Button type="button" variant="outline" onClick={() => onRemove(c.id)}>
                  Remove
                </Button>
              </li>
            ))}
            {(contacts.data ?? []).length === 0 && !contacts.loading ? (
              <li className="text-sm text-on-surface-variant">Add at least one contact before sending SOS.</li>
            ) : null}
          </ul>
          <form onSubmit={onAdd} className="mt-6 grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-name">Name</Label>
              <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="contact-phone">Phone</Label>
              <Input
                id="contact-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="+8801…"
              />
            </div>
            <Button type="submit" className="sm:col-span-2" disabled={busy}>
              Save contact
            </Button>
          </form>
        </section>

        <section className="rounded-default border border-error/40 bg-error-container/30 p-5">
          <h2 className="font-display text-lg text-on-surface">Send SOS</h2>
          <div className="mt-3">
            <Label htmlFor="typed-address">Fallback address (optional)</Label>
            <Input
              id="typed-address"
              value={typedAddress}
              onChange={(e) => setTypedAddress(e.target.value)}
              placeholder="Area, landmark, or full address"
            />
          </div>
          <Button
            type="button"
            variant="danger"
            className="mt-4 w-full sm:w-auto"
            disabled={busy || (contacts.data ?? []).length === 0}
            onClick={onSos}
          >
            {busy ? 'Sending…' : 'Send SOS to trusted contacts'}
          </Button>
        </section>
      </div>
    </div>
  )
}

export function SosView() {
  return (
    <RequireAuth>
      <RequireVerified>
        <SosPanel />
      </RequireVerified>
    </RequireAuth>
  )
}