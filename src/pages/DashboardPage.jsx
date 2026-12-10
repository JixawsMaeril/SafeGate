import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'
import HazardBadge from '../components/HazardBadge'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { HAZARD_CATEGORIES, ZONES } from '../data/seedData'
import {
  STATUS_META,
  detectAreaConflicts,
  formatDateTimeID,
} from '../utils/permitUtils'

export default function DashboardPage() {
  const { permits, activeRoleId } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [hazardFilter, setHazardFilter] = useState('ALL')
  const [zoneFilter, setZoneFilter] = useState('ALL')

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
        label: 'Izin Kerja Aktif',
        value: active,
        hint: 'Sedang berlangsung',
        Icon: CheckCircle2,
        tone: 'text-emerald-600 dark:text-emerald-400',
        filterStatus: 'APPROVED_ACTIVE',
      },
      {
        label: 'Menunggu Verifikasi K3',
        value: pendingHse,
        hint: 'Antrean Level 1 (HSE)',
        Icon: ShieldCheck,
        tone: 'text-sky-600 dark:text-sky-400',
        filterStatus: 'PENDING_HSE',
      },
      {
        label: 'Menunggu ACC Manajer',
        value: pendingManager,
        hint: 'Antrean Level 2 (Final)',
        Icon: Clock,
        tone: 'text-indigo-600 dark:text-indigo-400',
        filterStatus: 'PENDING_MANAGER',
      },
      {
        label: 'Revisi / Ditangguhkan',
        value: attention,
        hint: 'Butuh tindak lanjut',
        Icon: AlertTriangle,
        tone: 'text-amber-600 dark:text-amber-400',
        filterStatus: 'REVISION_REQUIRED',
      },
    ]
  }, [permits])

  const filteredPermits = useMemo(() => {
    const q = search.trim().toLowerCase()
    return permits.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false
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
  }, [permits, search, statusFilter, hazardFilter, zoneFilter])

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
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="glass-card rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wider uppercase text-blue-600 dark:text-blue-400">
            Dashboard Tata Kelola &amp; Kepatuhan K3
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Pemantauan Izin Kerja Berisiko (Permit-to-Work)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Pantau alur persetujuan berjenjang antara Pelaksana, Petugas K3
            (HSE), dan Manajer Area secara transparan beserta deteksi konflik
            zona kerja.
          </p>
        </div>

        {activeRoleId === 'APPLICANT' ? (
          <Link to="/permits/new" className="btn-primary focus-ring shrink-0">
            <FilePlus2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Ajukan Izin Baru</span>
          </Link>
        ) : (
          <div className="glass-subtle rounded-2xl px-4 py-3 text-xs text-slate-600 dark:text-slate-300 shrink-0 max-w-xs">
            Ingin mencoba membuat izin baru? Ganti peran di header ke{' '}
            <strong className="text-slate-900 dark:text-white">
              Pelaksana / Teknisi
            </strong>
            .
          </div>
        )}
      </section>

      {/* 4 KPI Cards */}
      <section
        aria-label="Ringkasan status izin kerja"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {kpis.map(({ label, value, hint, Icon, tone, filterStatus }) => {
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
                isSelected ? 'ring-2 ring-blue-500/70' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {label}
                </span>
                <div
                  className={`w-9 h-9 rounded-xl glass-subtle flex items-center justify-center ${tone}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
              </div>
              <p className="text-3xl sm:text-4xl font-light tracking-tight mt-3 tabular-nums">
                {value}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {hint}
              </p>
            </button>
          )
        })}
      </section>

      {/* Zone Safety Overview */}
      <section className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-medium">
              Pemantauan Zona Fasilitas (Zone Safety Matrix)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Klik zona untuk menyaring daftar izin di lokasi tersebut.
            </p>
          </div>
          {zoneFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setZoneFilter('ALL')}
              className="btn-glass text-xs min-h-[34px] px-3 self-start focus-ring"
            >
              Tampilkan Semua Zona
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {zoneSummary.map((zone) => {
            const active = zoneFilter === zone.id
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() =>
                  setZoneFilter((prev) => (prev === zone.id ? 'ALL' : zone.id))
                }
                className={`text-left glass-subtle rounded-2xl p-3.5 transition-all hover:bg-white/60 dark:hover:bg-slate-800/70 focus-ring cursor-pointer ${
                  active ? 'ring-2 ring-blue-500/80' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <MapPin
                    className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                    strokeWidth={1.5}
                  />
                  {zone.hasConflict ? (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      Konflik Jadwal
                    </span>
                  ) : zone.activeCount > 0 ? (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      {zone.activeCount} Aktif
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-400">
                      Aman
                    </span>
                  )}
                </div>
                <p className="font-medium text-sm mt-2.5 leading-snug">
                  {zone.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {zone.riskNote}
                </p>
                {zone.pendingCount > 0 && (
                  <p className="text-[11px] text-sky-700 dark:text-sky-300 mt-1.5 font-medium">
                    {zone.pendingCount} dalam antrean review
                  </p>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Filter & Permit List */}
      <section className="glass-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-medium">
              Daftar Pengajuan Izin Kerja ({filteredPermits.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih berkas untuk meninjau checklist K3, status berjenjang, atau
              melakukan tindakan approval.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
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
                className="glass-subtle w-full rounded-xl pl-10 pr-3.5 py-2 text-sm focus-ring min-h-[40px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter berdasarkan status"
              className="glass-subtle rounded-xl px-3 py-2 text-sm focus-ring min-h-[40px] cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                Semua Status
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
              className="glass-subtle rounded-xl px-3 py-2 text-sm focus-ring min-h-[40px] cursor-pointer"
            >
              <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                Semua Kategori Bahaya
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
          </div>
        </div>

        {filteredPermits.length === 0 ? (
          <div className="glass-subtle rounded-2xl p-8 text-center space-y-2">
            <p className="font-medium text-sm">
              Tidak ada berkas izin kerja yang sesuai filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setStatusFilter('ALL')
                setHazardFilter('ALL')
                setZoneFilter('ALL')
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
                  <tr className="border-b border-slate-300/40 dark:border-white/10 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-3 pr-4">Kode PTW</th>
                    <th className="py-3 pr-4">Pekerjaan &amp; Zona</th>
                    <th className="py-3 pr-4">Kategori Bahaya</th>
                    <th className="py-3 pr-4">Pelaksana &amp; Jadwal</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300/30 dark:divide-white/10 text-sm">
                  {filteredPermits.map((permit) => {
                    const conflicts = detectAreaConflicts(permit, permits)
                    return (
                      <tr
                        key={permit.id}
                        className="hover:bg-white/35 dark:hover:bg-white/5 transition-colors"
                      >
                        <td className="py-3.5 pr-4 align-top whitespace-nowrap">
                          <span className="font-mono text-xs font-medium px-2 py-1 rounded-lg glass-subtle">
                            {permit.id}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 align-top max-w-xs">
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
                                Konflik Jadwal ({conflicts.length})
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 align-top whitespace-nowrap">
                          <HazardBadge categoryId={permit.hazardCategory} compact />
                        </td>
                        <td className="py-3.5 pr-4 align-top text-xs text-slate-600 dark:text-slate-300">
                          <p className="font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.5} />
                            {permit.applicantName} ({permit.teamCount} org)
                          </p>
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                            {formatDateTimeID(permit.startTime)}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 align-top">
                          <StatusBadge permit={permit} />
                        </td>
                        <td className="py-3.5 align-top text-right whitespace-nowrap">
                          <Link
                            to={`/permits/${permit.id}`}
                            className="btn-glass text-xs min-h-[34px] px-3 focus-ring"
                          >
                            <span>Detail</span>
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
                    className="glass-subtle rounded-2xl p-4 space-y-3"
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

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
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
                        className="btn-primary text-xs min-h-[34px] px-3 focus-ring"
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
    </div>
  )
}
