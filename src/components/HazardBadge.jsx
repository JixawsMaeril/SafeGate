import { ArrowUpFromLine, Flame, ShieldAlert, Zap } from 'lucide-react'
import { HAZARD_CATEGORIES } from '../data/seedData'

const HAZARD_STYLE = {
  hot_work: {
    Icon: Flame,
    badge: 'text-amber-700 dark:text-amber-300 bg-amber-500/12 border-amber-500/25',
  },
  work_at_height: {
    Icon: ArrowUpFromLine,
    badge: 'text-sky-700 dark:text-sky-300 bg-sky-500/12 border-sky-500/25',
  },
  electrical: {
    Icon: Zap,
    badge: 'text-indigo-700 dark:text-indigo-300 bg-indigo-500/12 border-indigo-500/25',
  },
  confined_space: {
    Icon: ShieldAlert,
    badge: 'text-teal-700 dark:text-teal-300 bg-teal-500/12 border-teal-500/25',
  },
}

export default function HazardBadge({ categoryId, compact = false }) {
  const category = HAZARD_CATEGORIES[categoryId] || HAZARD_CATEGORIES.hot_work
  const style = HAZARD_STYLE[categoryId] || HAZARD_STYLE.hot_work
  const { Icon } = style

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border backdrop-blur-sm ${style.badge}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>{compact ? category.shortLabel : category.label}</span>
    </span>
  )
}
