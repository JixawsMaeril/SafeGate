import { HAZARD_CATEGORIES } from '../data/seedData'

export const STATUS_META = {
  DRAFT: {
    label: 'Draft',
    pillClass:
      'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-400/30',
  },
  PENDING_HSE: {
    label: 'Menunggu K3 (HSE)',
    pillClass:
      'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30',
  },
  PENDING_MANAGER: {
    label: 'Menunggu Manajer',
    pillClass:
      'bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-500/30',
  },
  REVISION_REQUIRED: {
    label: 'Perlu Revisi',
    pillClass:
      'bg-amber-500/18 text-amber-900 dark:text-amber-300 border-amber-500/35',
  },
  APPROVED_ACTIVE: {
    label: 'Izin Aktif',
    pillClass:
      'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  CLOSED: {
    label: 'Selesai / Ditutup',
    pillClass:
      'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-400/30',
  },
  REJECTED: {
    label: 'Ditolak',
    pillClass:
      'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
  },
  SUSPENDED: {
    label: 'Ditangguhkan (Darurat)',
    pillClass:
      'bg-rose-500/20 text-rose-900 dark:text-rose-200 border-rose-500/40',
  },
}

export const ACTION_LABELS = {
  CREATED_DRAFT: 'Menyimpan Draft',
  SUBMITTED: 'Mengajukan ke Petugas K3',
  RESUBMITTED: 'Mengajukan Ulang Revisi',
  VERIFIED_HSE: 'Lolos Verifikasi K3 (HSE)',
  APPROVED_FINAL: 'Menyetujui & Menerbitkan Izin',
  REQUEST_REVISION: 'Meminta Revisi Berkas',
  REJECTED: 'Menolak Izin Kerja',
  SUSPENDED: 'Menghentikan Darurat (Suspend)',
  REINSTATED: 'Mencabut Suspend (Mengaktifkan Kembali)',
  CLOSED: 'Menutup Izin Kerja',
}

export function isPermitExpired(permit) {
  if (!permit || permit.status !== 'APPROVED_ACTIVE' || !permit.endTime) {
    return false
  }
  return new Date(permit.endTime).getTime() < Date.now()
}

export function detectAreaConflicts(candidate, allPermits) {
  if (!candidate?.zoneId || !candidate?.startTime || !candidate?.endTime) {
    return []
  }

  const startA = new Date(candidate.startTime).getTime()
  const endA = new Date(candidate.endTime).getTime()
  if (Number.isNaN(startA) || Number.isNaN(endA) || endA <= startA) {
    return []
  }

  const activeStatuses = ['PENDING_HSE', 'PENDING_MANAGER', 'APPROVED_ACTIVE']

  return allPermits.filter((other) => {
    if (other.id === candidate.id) return false
    if (other.zoneId !== candidate.zoneId) return false
    if (!activeStatuses.includes(other.status)) return false

    const startB = new Date(other.startTime).getTime()
    const endB = new Date(other.endTime).getTime()
    return startA < endB && endA > startB
  })
}

export function formatDateTimeID(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function generatePermitId(existingPermits) {
  const numbers = existingPermits
    .map((p) => {
      const match = String(p.id).match(/PTW-2026-(\d+)/)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter((n) => !Number.isNaN(n))
  const nextNum = (numbers.length > 0 ? Math.max(...numbers) : 0) + 1
  return `PTW-2026-${String(nextNum).padStart(3, '0')}`
}

export function buildDefaultChecklist(hazardCategory) {
  const category = HAZARD_CATEGORIES[hazardCategory] || HAZARD_CATEGORIES.hot_work
  return category.checklist.map((item) => ({ ...item, checked: false }))
}

export function isTaskForRole(roleId, permit) {
  if (!permit) return false
  if (roleId === 'HSE') return permit.status === 'PENDING_HSE'
  if (roleId === 'MANAGER') return permit.status === 'PENDING_MANAGER'
  if (roleId === 'APPLICANT') {
    return ['DRAFT', 'REVISION_REQUIRED', 'SUSPENDED'].includes(permit.status)
  }
  return false
}

export function countPendingTasksForRole(roleId, permits) {
  return permits.filter((p) => isTaskForRole(roleId, p)).length
}

function escapeCsvCell(value) {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportPermitsToCsv(permits) {
  const headers = [
    'Kode PTW',
    'No Work Order',
    'Judul Pekerjaan',
    'Kategori Bahaya',
    'Zona Kerja',
    'Pelaksana',
    'Jumlah Pekerja',
    'Waktu Mulai',
    'Waktu Selesai',
    'Status',
    'Verifikator K3',
    'Manajer Area',
  ]

  const rows = permits.map((p) => [
    p.id,
    p.workOrderNo || '-',
    p.title,
    HAZARD_CATEGORIES[p.hazardCategory]?.label || p.hazardCategory,
    p.zoneName,
    p.applicantName,
    p.teamCount,
    p.startTime,
    p.endTime,
    STATUS_META[p.status]?.label || p.status,
    p.hseReviewer || '-',
    p.managerApprover || '-',
  ])

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\r\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStamp = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `safegate-ptw-laporan-${dateStamp}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function getRecentAuditLogs(permits, limit = 8) {
  return permits
    .flatMap((permit) =>
      (permit.auditTrail || []).map((log) => ({
        ...log,
        permitId: permit.id,
        permitTitle: permit.title,
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, limit)
}

export function generateVerificationMatrix(seedText, size = 9) {
  let hash = 2166136261
  const text = String(seedText || 'PTW')
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const cells = []
  for (let r = 0; r < size; r += 1) {
    const row = []
    for (let c = 0; c < size; c += 1) {
      const inTopLeftFinder = r < 3 && c < 3
      const inTopRightFinder = r < 3 && c >= size - 3
      const inBottomLeftFinder = r >= size - 3 && c < 3

      if (inTopLeftFinder || inTopRightFinder || inBottomLeftFinder) {
        const localR = r >= size - 3 ? r - (size - 3) : r
        const localC = c >= size - 3 ? c - (size - 3) : c
        const isBorder =
          localR === 0 || localR === 2 || localC === 0 || localC === 2
        const isCenter = localR === 1 && localC === 1
        row.push(isBorder || isCenter)
      } else {
        hash ^= (r * 31 + c * 17) & 0xff
        hash = Math.imul(hash, 16777619)
        row.push((hash >>> 0) % 2 === 0)
      }
    }
    cells.push(row)
  }
  return cells
}
