import type { ReactNode } from 'react'
import type { ProfessionalProfileResponse } from '../types/api'
import { TagPill } from './ui/FilkoPrimitives'

/** Single directory listing row — flat, uncluttered, scannable. */
export function ProfessionalCard({
  profile,
  action,
}: {
  profile: ProfessionalProfileResponse
  action?: ReactNode
}) {
  const isLawyer = profile.role === 'LAWYER'

  return (
    <article className="border-b border-hairline py-5 first:pt-2 last:border-b-0">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-lg text-ink">{profile.displayName}</h3>
            <TagPill tone={isLawyer ? 'violet' : 'yellow'}>
              {isLawyer ? 'Advocate' : 'Psychiatrist'}
            </TagPill>
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">{profile.specialty}</p>
          {profile.bio ? (
            <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-on-surface-variant">{profile.bio}</p>
          ) : null}
        </div>

        <dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-2 text-sm sm:text-right">
          <div>
            <dt className="text-xs text-outline">District</dt>
            <dd className="font-medium text-ink">{profile.district}</dd>
          </div>
          <div>
            <dt className="text-xs text-outline">Fee</dt>
            <dd className="font-medium tabular-nums text-ink">৳{profile.feeBdt.toLocaleString()}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-outline">Languages</dt>
            <dd className="text-on-surface-variant">{profile.languages}</dd>
          </div>
        </dl>
      </div>
      {action ? <div className="mt-4">{action}</div> : null}
    </article>
  )
}
