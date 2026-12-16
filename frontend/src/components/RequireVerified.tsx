import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ButtonLink } from './ui/Button'
import { EmptyState } from './ui/PageStates'

export function RequireVerified({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  if (!user.verified) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          title="Verification required"
          description="Community, SOS, and the evidence vault unlock after your NID and selfie are approved."
          action={
            <ButtonLink to="/verify" variant="primary">
              Complete verification
            </ButtonLink>
          }
        />
        <p className="mt-6 text-center text-sm text-on-surface-variant">
          Already submitted?{' '}
          <Link to="/dashboard" className="font-semibold text-primary underline-offset-2 hover:underline">
            Check status on your dashboard
          </Link>
        </p>
      </div>
    )
  }

  return children
}