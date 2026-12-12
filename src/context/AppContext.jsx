import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { INITIAL_PERMITS, ROLES, ZONES } from '../data/seedData'
import { generatePermitId } from '../utils/permitUtils'
import { AppContext } from './appContextObject'

const STORAGE_KEYS = {
  PERMITS: 'safegate_ptw_permits_v2',
  ROLE: 'safegate_ptw_role_v1',
  THEME: 'safegate_ptw_theme_v1',
}

function loadPermits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PERMITS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Fallback to initial seed data if localStorage unavailable or malformed
  }
  return INITIAL_PERMITS
}

function loadRole() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ROLE)
    if (saved && ROLES.some((r) => r.id === saved)) return saved
  } catch {
    // Ignore storage error
  }
  return 'APPLICANT'
}

function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Ignore storage error
  }
  return 'light'
}

function applyThemeClass(nextTheme) {
  const root = document.documentElement
  if (nextTheme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export function AppProvider({ children }) {
  const [permits, setPermits] = useState(loadPermits)
  const [activeRoleId, setActiveRoleId] = useState(loadRole)
  const [theme, setTheme] = useState(loadTheme)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PERMITS, JSON.stringify(permits))
    } catch {
      // Ignore quota error
    }
  }, [permits])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLE, activeRoleId)
    } catch {
      // Ignore error
    }
  }, [activeRoleId])

  useEffect(() => {
    applyThemeClass(theme)
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme)
    } catch {
      // Ignore error
    }
  }, [theme])

  const activeRole = ROLES.find((r) => r.id === activeRoleId) || ROLES[0]

  const showToast = (message, type = 'success') => {
    const id = Date.now()
    setToast({ id, message, type })
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 3600)
  }

  const toggleTheme = async (event) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (
      typeof document.startViewTransition !== 'function' ||
      prefersReducedMotion
    ) {
      setTheme(nextTheme)
      return
    }

    const rect = event?.currentTarget?.getBoundingClientRect?.()
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    try {
      const transition = document.startViewTransition(() => {
        applyThemeClass(nextTheme)
        flushSync(() => {
          setTheme(nextTheme)
        })
      })

      await transition.ready

      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 380,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      )
    } catch {
      setTheme(nextTheme)
    }
  }

  const switchRole = (roleId) => {
    setActiveRoleId(roleId)
    const target = ROLES.find((r) => r.id === roleId)
    if (target) {
      showToast(`Beralih ke peran: ${target.label}`, 'info')
    }
  }

  const resetDemoData = () => {
    setPermits(INITIAL_PERMITS)
    setActiveRoleId('APPLICANT')
    showToast('Data demo berhasil dikembalikan ke kondisi awal.', 'info')
  }

  const createPermit = (payload, submitNow = true) => {
    const now = new Date().toISOString()
    const id = generatePermitId(permits)
    const zone = ZONES.find((z) => z.id === payload.zoneId)
    const toStatus = submitNow ? 'PENDING_HSE' : 'DRAFT'
    const action = submitNow ? 'SUBMITTED' : 'CREATED_DRAFT'

    const newPermit = {
      ...payload,
      id,
      zoneName: zone ? zone.name : payload.zoneName,
      status: toStatus,
      closureChecklist: { areaClean: false, lotoRemoved: false, notes: '' },
      hseReviewer: null,
      managerApprover: null,
      createdAt: now,
      updatedAt: now,
      auditTrail: [
        {
          id: `log-${Date.now()}`,
          timestamp: now,
          actorName: payload.applicantName || activeRole.actorName,
          actorRole: 'APPLICANT',
          action,
          fromStatus: 'NEW',
          toStatus,
          comment: submitNow
            ? 'Pengajuan izin kerja baru dikirim untuk verifikasi K3 (HSE).'
            : 'Disimpan sebagai draft sementara.',
        },
      ],
    }

    setPermits((prev) => [newPermit, ...prev])
    showToast(
      submitNow
        ? `Izin ${id} berhasil diajukan ke Petugas K3.`
        : `Draft izin ${id} tersimpan.`
    )
    return newPermit
  }

  const updateAndResubmitPermit = (id, payload, submitNow = true) => {
    const now = new Date().toISOString()
    const zone = ZONES.find((z) => z.id === payload.zoneId)

    setPermits((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const toStatus = submitNow ? 'PENDING_HSE' : 'DRAFT'
        const action =
          item.status === 'REVISION_REQUIRED' && submitNow
            ? 'RESUBMITTED'
            : submitNow
              ? 'SUBMITTED'
              : 'CREATED_DRAFT'

        return {
          ...item,
          ...payload,
          zoneName: zone ? zone.name : item.zoneName,
          status: toStatus,
          updatedAt: now,
          auditTrail: [
            ...item.auditTrail,
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actorName: payload.applicantName || activeRole.actorName,
              actorRole: 'APPLICANT',
              action,
              fromStatus: item.status,
              toStatus,
              comment: submitNow
                ? 'Berkas diperbarui dan diajukan ulang untuk verifikasi K3.'
                : 'Pembaruan draft disimpan.',
            },
          ],
        }
      })
    )

    showToast(
      submitNow
        ? `Izin ${id} berhasil diajukan ulang ke Petugas K3.`
        : `Perubahan draft ${id} tersimpan.`
    )
  }

  const transitionPermit = ({ id, action, toStatus, comment }) => {
    const now = new Date().toISOString()

    setPermits((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item

        const updatedFields = {
          status: toStatus,
          updatedAt: now,
        }

        if (action === 'VERIFIED_HSE') {
          updatedFields.hseReviewer = activeRole.actorName
        }
        if (action === 'APPROVED_FINAL') {
          updatedFields.managerApprover = activeRole.actorName
        }

        return {
          ...item,
          ...updatedFields,
          auditTrail: [
            ...item.auditTrail,
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actorName: activeRole.actorName,
              actorRole: activeRole.id,
              action,
              fromStatus: item.status,
              toStatus,
              comment: comment || '-',
            },
          ],
        }
      })
    )

    showToast(`Status izin ${id} diperbarui.`)
  }

  const closePermit = (id, closureChecklist) => {
    const now = new Date().toISOString()

    setPermits((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        return {
          ...item,
          status: 'CLOSED',
          closureChecklist,
          updatedAt: now,
          auditTrail: [
            ...item.auditTrail,
            {
              id: `log-${Date.now()}`,
              timestamp: now,
              actorName: activeRole.actorName,
              actorRole: activeRole.id,
              action: 'CLOSED',
              fromStatus: item.status,
              toStatus: 'CLOSED',
              comment:
                closureChecklist.notes?.trim() ||
                'Pekerjaan selesai, area dipastikan bersih dan aman.',
            },
          ],
        }
      })
    )

    showToast(`Izin ${id} berhasil ditutup.`)
  }

  const deleteDraft = (id) => {
    const target = permits.find((p) => p.id === id)
    if (!target || target.status !== 'DRAFT') return
    setPermits((prev) => prev.filter((item) => item.id !== id))
    showToast(`Draft ${id} berhasil dihapus.`, 'info')
  }

  return (
    <AppContext.Provider
      value={{
        permits,
        activeRole,
        activeRoleId,
        theme,
        toast,
        toggleTheme,
        switchRole,
        resetDemoData,
        createPermit,
        updateAndResubmitPermit,
        transitionPermit,
        closePermit,
        deleteDraft,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
