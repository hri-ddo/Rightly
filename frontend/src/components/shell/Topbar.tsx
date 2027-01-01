import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Calendar, Clock, Menu, ShieldOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { schedulingService } from '../../services/schedulingService'
import { useAsyncResource } from '../../hooks/useAsyncResource'
import { NotificationBell } from '../NotificationBell'
import { StatChip } from '../ui/FilkoPrimitives'
import { ProfileMenu } from './ProfileMenu'
import { SearchBox } from './SearchBox'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const fetchMeetings = useCallback(async () => {
    if (!user) return { items: [], now: 0 }
    const items = await schedulingService.meetings()
    return { items, now: Date.now() }
  }, [user])

  const meetings = useAsyncResource(fetchMeetings, [user?.id])

  const cutoff = (meetings.data?.now ?? 0) - 60 * 60 * 1000
  const upcomingCount = (meetings.data?.items ?? []).filter((m) => {
    if (m.status === 'DECLINED') return false
    if (!m.startTimeUtc) return m.status === 'REQUESTED'
    return new Date(m.startTimeUtc).getTime() >= cutoff
  }).length

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  if (!user) return null

  const verified = user.verificationStatus === 'VERIFIED'
  const pending = user.verificationStatus === 'PENDING'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-hairline/80 bg-canvas/95 px-4 backdrop-blur-sm lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-default border border-hairline bg-surface-container-lowest text-ink hover:border-ink lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden />
        </button>
        <SearchBox />
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <div className="hidden items-center gap-2 md:flex">
          <StatChip
            icon={
              verified ? (
                <BadgeCheck className="h-3.5 w-3.5 text-success" aria-hidden />
              ) : pending ? (
                <Clock className="h-3.5 w-3.5 text-accent-yellow-hover" aria-hidden />
              ) : (
                <ShieldOff className="h-3.5 w-3.5 text-outline" aria-hidden />
              )
            }
          >
            {verified ? 'Verified' : pending ? 'In review' : 'Unverified'}
          </StatChip>
          <StatChip icon={<Calendar className="h-3.5 w-3.5 text-accent-violet" aria-hidden />}>
            {meetings.loading ? '…' : `${upcomingCount} upcoming`}
          </StatChip>
        </div>

        <NotificationBell />
        <ProfileMenu
          name={user.fullName}
          email={user.email ?? user.phone}
          showProfileEdit={user.role === 'LAWYER' || user.role === 'PSYCHIATRIST'}
          onLogout={() => void onLogout()}
        />
      </div>
    </header>
  )
}
