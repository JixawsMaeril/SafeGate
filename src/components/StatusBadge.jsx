import { STATUS_META, isPermitExpired } from '../utils/permitUtils'

export default function StatusBadge({ permit, statusOverride }) {
  const status = statusOverride || permit?.status || 'DRAFT'
  const meta = STATUS_META[status] || STATUS_META.DRAFT
  const expired = permit ? isPermitExpired(permit) : false

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border backdrop-blur-md ${meta.pillClass}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
        {meta.label}
      </span>
      {expired && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30">
          Kedaluwarsa
        </span>
      )}
    </span>
  )
}
