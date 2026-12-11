import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  ListChecks,
  MapPin,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react'
import HazardBadge from '../components/HazardBadge'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/appContextObject'
import { HAZARD_CATEGORIES, ZONES } from '../data/seedData'
import {
  ACTION_LABELS,
  STATUS_META,
  countPendingTasksForRole,
  detectAreaConflicts,
  exportPermitsToCsv,
  formatDateTimeID,
  getRecentAuditLogs,
  isTaskForRole,
} from '../utils/permitUtils'

export default function DashboardPage() {
  const { permits, activeRole, activeRoleId } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [hazardFilter, setHazardFilter] = useState('ALL')
  const [zoneFilter, setZoneFilter] = useState('ALL')
  const [scopeState, setScopeState] = useState({
    roleId: activeRoleId,
    value: 'ALL',
  })

  const scopeFilter =
    scopeState.roleId === activeRoleId ? scopeState.value : 'ALL'

  const toggleScopeFilter = (nextValue) => {
    setScopeState((prev) => {
      const current = prev.roleId === activeRoleId ? prev.value : 'ALL'
      return {
        roleId: activeRoleId,
        value: current === nextValue ? 'ALL' : nextValue,
      }
    })
  }

  const myTaskCount = useMemo(
    () => countPendingTasksForRole(activeRoleId, permits),
    [activeRoleId, permits]
  )

  const mySubmissionsCount = useMemo(
    () =>
      activeRoleId === 'APPLICANT'
        ? permits.filter((p) => p.applicantName === activeRole.actorName).length
        : 0,
    [activeRoleId, activeRole.actorName, permits]
  )

  const recentAuditLogs = useMemo(
    () => (activeRoleId === 'AUDITOR' ? getRecentAuditLogs(permits, 8) : []),
    [activeRoleId, permits]
  )

  const kpis = useMemo(() => {
    const active = permits.filter((p) => p.status === 'APPROVED_ACTIVE').length
    const pendingHse = permits.filter((p) => p.status === 'PENDING_HSE').length
    const pendingManager = permits.filter(
      (p) => p.status === 'PENDING_MANAGER'
    ).length
    const attention = permits.filter(
      (p) => p.status === 'REVISION_REQUIRED' || p.status === 'SUSPENDED'
    ).length

    return [
      {
        label: 'Izin Aktif',
        value: active,
        Icon: CheckCircle2,
        tone: 'text-emerald-600 dark:text-emerald-400',
        filterStatus: 'APPROVED_ACTIVE',
      },
      {
        label: 'Menunggu K3',
        value: pendingHse,
        Icon: ShieldCheck,
        tone: 'text-sky-600 dark:text-sky-400',
        filterStatus: 'PENDING_HSE',
      },
      {
        label: 'Menunggu Manajer',
        value: pendingManager,
        Icon: Clock,
        tone: 'text-indigo-600 dark:text-indigo-400',
        filterStatus: 'PENDING_MANAGER',
      },
      {
        label: 'Revisi / Suspend',
        value: attention,
        Icon: AlertTriangle,
        tone: 'text-amber-600 dark:text-amber-400',
        filterStatus: 'ATTENTION',
      },
    ]
  }, [permits])

  const filteredPermits = useMemo(() => {
    const q = search.trim().toLowerCase()
    return permits.filter((p) => {
      if (
        scopeFilter === 'ACTION_REQUIRED' &&
        activeRoleId !== 'AUDITOR' &&
        !isTaskForRole(activeRoleId, p)
      ) {
        return false
      }
      if (
        scopeFilter === 'MY_SUBMISSIONS' &&
        activeRoleId === 'APPLICANT' &&
        p.applicantName !== activeRole.actorName
      ) {
        return false
      }
      if (statusFilter === 'ATTENTION') {
        if (p.status !== 'REVISION_REQUIRED' && p.status !== 'SUSPENDED') {
          return false
        }
      } else if (statusFilter !== 'ALL' && p.status !== statusFilter) {
        return false
      }
      if (hazardFilter !== 'ALL' && p.hazardCategory !== hazardFilter)
        return false
      if (zoneFilter !== 'ALL' && p.zoneId !== zoneFilter) return false
      if (!q) return true
      return (
        p.id.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.applicantName.toLowerCase().includes(q) ||
        p.zoneName.toLowerCase().includes(q)
      )
    })
  }, [
    permits,
    search,
    statusFilter,
    hazardFilter,
    zoneFilter,
    scopeFilter,
    activeRoleId,
    activeRole.actorName,
  ])

  const zoneSummary = useMemo(() => {
    return ZONES.map((zone) => {
      const zonePermits = permits.filter((p) => p.zoneId === zone.id)
      const activeCount = zonePermits.filter(
        (p) => p.status === 'APPROVED_ACTIVE'
      ).length
      const pendingCount = zonePermits.filter(
        (p) => p.status === 'PENDING_HSE' || p.status === 'PENDING_MANAGER'
      ).length
      const hasConflict = zonePermits.some(
        (p) => detectAreaConflicts(p, permits).length > 0
      )
      return {
        ...zone,
        activeCount,
        pendingCount,
        hasConflict,
      }
    })
  }, [permits])

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 4 KPI Cards */}
      <section
        aria-label="Ringkasan status izin kerja"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {kpis.map(({ label, value, Icon, tone, filterStatus }) => {
          const isSelected = statusFilter === filterStatus
          return (
            <button
              key={label}
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  prev === filterStatus ? 'ALL' : filterStatus
                )
              }
              className={`text-left glass-card-interactive rounded-3xl p-4 sm:p-5 focus-ring cursor-pointer ${
                isSelected ? 'ring-2 ring-blue-500/80' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {label}
                </span>
                <div
                  className={`w-8 h-8 rounded-xl glass-subtle flex items-center justify-center ${tone}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
              </div>
              <p className="text-3xl sm:text-4xl font-light tracking-tight mt-2 tabular-nums">
                {value}
              </p>
            </button>
          )
        })}
      </section>

      {/* Zone Safety Overview */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-medium">Zona Fasilitas</h2>
          {zoneFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setZoneFilter('ALL')}
              className="btn-glass text-xs min-h-[32px] px-3 focus-ring"
            >
              Semua Zona
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {zoneSummary.map((zone) => {
            const active = zoneFilter === zone.id
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() =>
                  setZoneFilter((prev) => (prev === zone.id ? 'ALL' : zone.id))
                }
                className={`text-left glass-subtle rounded-2xl p-3.5 transition-all hover:bg-white/60 dark:hover:bg-slate-800/75 focus-ring cursor-pointer ${
                  active ? 'ring-2 ring-blue-500/80' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <MapPin
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                    strokeWidth={1.5}
                  />
                  {zone.hasConflict ? (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-rose-500/18 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      Konflik
                    </span>
                  ) : zone.activeCount > 0 ? (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      {zone.activeCount} Aktif
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-500/12 text-slate-600 dark:text-slate-400">
                      Aman
                    </span>
                  )}
                </div>
                <p className="font-medium text-sm mt-2 leading-snug">
                  {zone.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {zone.riskNote}
                </p>
                {zone.pendingCount > 0 && (
                  <p className="text-[11px] text-sky-700 dark:text-sky-300 mt-1 font-medium">
                    {zone.pendingCount} antrean
                  </p>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Filter & Permit List */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h2 className="text-sm sm:text-base font-medium">
            Daftar Izin Kerja ({filteredPermits.length})
          </h2>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2">
            <div className="relative min-w-[220px]">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode PTW, judul, pelaksana..."
                aria-label="Cari izin kerja"
                className="glass-subtle w-full rounded-xl pl-10 pr-3.5 py-1.5 text-sm focus-ring min-h-[38px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter berdasarkan status"
              className="glass-subtle rounded-xl px-3 py-1.5 text-sm focus-ring min-h-[38px] cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                Semua Status
              </option>
              <option value="ATTENTION" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                Revisi / Suspend
              </option>
              {Object.entries(STATUS_META).map(([key, meta]) => (
                <option
                  key={key}
                  value={key}
                  className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                >
                  {meta.label}
                </option>
              ))}
            </select>

            <select
              value={hazardFilter}
              onChange={(e) => setHazardFilter(e.target.value)}
              aria-label="Filter berdasarkan kategori bahaya"
              className="glass-subtle rounded-xl px-3 py-1.5 text-sm focus-ring min-h-[38px] cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                Semua Kategori
              </option>
              {Object.values(HAZARD_CATEGORIES).map((cat) => (
                <option
                  key={cat.id}
                  value={cat.id}
                  className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                >
                  {cat.shortLabel}
                </option>
              ))}
            </select>

            {activeRoleId !== 'AUDITOR' && (
              <button
                type="button"
                onClick={() => toggleScopeFilter('ACTION_REQUIRED')}
                aria-pressed={scopeFilter === 'ACTION_REQUIRED'}
                title="Tampilkan izin yang butuh tindakan peran aktif sekarang"
                className={
                  scopeFilter === 'ACTION_REQUIRED'
                    ? 'btn-primary text-xs focus-ring'
                    : 'btn-glass text-xs focus-ring'
                }
              >
                <ListChecks className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Perlu Tindakan ({myTaskCount})</span>
              </button>
            )}

            {activeRoleId === 'APPLICANT' && (
              <button
                type="button"
                onClick={() => toggleScopeFilter('MY_SUBMISSIONS')}
                aria-pressed={scopeFilter === 'MY_SUBMISSIONS'}
                title="Tampilkan seluruh izin atas nama pelaksana aktif"
                className={
                  scopeFilter === 'MY_SUBMISSIONS'
                    ? 'btn-primary text-xs focus-ring'
                    : 'btn-glass text-xs focus-ring'
                }
              >
                <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Pengajuan Saya ({mySubmissionsCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => exportPermitsToCsv(filteredPermits)}
              disabled={filteredPermits.length === 0}
              className="btn-glass text-xs focus-ring"
              title="Unduh laporan izin kerja terfilter (.csv)"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        {filteredPermits.length === 0 ? (
          <div className="glass-subtle rounded-2xl p-6 text-center space-y-2">
            <p className="font-medium text-sm">
              Tidak ada izin kerja sesuai filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setStatusFilter('ALL')
                setHazardFilter('ALL')
                setZoneFilter('ALL')
                setScopeState({ roleId: activeRoleId, value: 'ALL' })
              }}
              className="btn-glass text-xs focus-ring"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-300/40 dark:border-white/12 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4">Kode</th>
                    <th className="py-2.5 pr-4">Pekerjaan &amp; Zona</th>
                    <th className="py-2.5 pr-4">Kategori</th>
                    <th className="py-2.5 pr-4">Pelaksana &amp; Jadwal</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300/30 dark:divide-white/10 text-sm">
                  {filteredPermits.map((permit) => {
                    const conflicts = detectAreaConflicts(permit, permits)
                    return (
                      <tr
                        key={permit.id}
                        className="hover:bg-white/35 dark:hover:bg-white/6 transition-colors"
                      >
                        <td className="py-3 pr-4 align-top whitespace-nowrap">
                          <span className="font-mono text-xs font-medium px-2 py-1 rounded-lg glass-subtle">
                            {permit.id}
                          </span>
                        </td>
                        <td className="py-3 pr-4 align-top max-w-xs">
                          <Link
                            to={`/permits/${permit.id}`}
                            className="font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-ring rounded"
                          >
                            {permit.title}
                          </Link>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" strokeWidth={1.5} />
                              {permit.zoneName}
                            </span>
                            {conflicts.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                                <AlertTriangle className="w-3 h-3" strokeWidth={1.5} />
                                Konflik ({conflicts.length})
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4 align-top whitespace-nowrap">
                          <HazardBadge categoryId={permit.hazardCategory} compact />
                        </td>
                        <td className="py-3 pr-4 align-top text-xs text-slate-600 dark:text-slate-300">
                          <p className="font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.5} />
                            {permit.applicantName}
                          </p>
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {formatDateTimeID(permit.startTime)}
                          </p>
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <StatusBadge permit={permit} />
                        </td>
                        <td className="py-3 align-top text-right whitespace-nowrap">
                          <Link
                            to={`/permits/${permit.id}`}
                            className="btn-glass text-xs min-h-[32px] px-3 focus-ring"
                          >
                            <span>Buka</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredPermits.map((permit) => {
                const conflicts = detectAreaConflicts(permit, permits)
                return (
                  <article
                    key={permit.id}
                    className="glass-subtle rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-lg glass-card">
                        {permit.id}
                      </span>
                      <StatusBadge permit={permit} />
                    </div>

                    <div>
                      <h3 className="font-medium text-sm leading-snug">
                        {permit.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                        {permit.zoneName}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <HazardBadge categoryId={permit.hazardCategory} compact />
                      {conflicts.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Konflik Zona
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-300/30 dark:border-white/10 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {permit.applicantName} • {formatDateTimeID(permit.startTime)}
                      </span>
                      <Link
                        to={`/permits/${permit.id}`}
                        className="btn-primary text-xs min-h-[32px] px-3 focus-ring"
                      >
                        Buka
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </section>

      {/* Auditor Global Audit Log Feed */}
      {activeRoleId === 'AUDITOR' && (
        <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-medium">
              Log Audit Global Terbaru ({recentAuditLogs.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {recentAuditLogs.map((log) => (
              <Link
                key={log.id}
                to={`/permits/${log.permitId}`}
                className="glass-subtle rounded-2xl p-3.5 space-y-1 hover:bg-white/55 dark:hover:bg-slate-800/70 transition-colors focus-ring"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium text-blue-600 dark:text-blue-400">
                    {log.permitId}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatDateTimeID(log.timestamp)}
                  </span>
                </div>
                <p className="text-xs font-semibold">
                  {ACTION_LABELS[log.action] || log.action} — {log.actorName} ({log.actorRole})
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {log.comment}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
