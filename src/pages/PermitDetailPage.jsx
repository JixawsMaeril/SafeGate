import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardEdit,
  Clock,
  Copy,
  Lock,
  MapPin,
  OctagonAlert,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import HazardBadge from '../components/HazardBadge'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/appContextObject'
import {
  ACTION_LABELS,
  detectAreaConflicts,
  formatDateTimeID,
  generateVerificationMatrix,
  isPermitExpired,
} from '../utils/permitUtils'

export default function PermitDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { permits, activeRoleId, transitionPermit, closePermit, deleteDraft } =
    useApp()

  const permit = useMemo(
    () => permits.find((p) => p.id === id),
    [permits, id]
  )

  const [reasonModal, setReasonModal] = useState(null) // { action, toStatus, title, placeholder }
  const [reasonText, setReasonText] = useState('')
  const [reasonError, setReasonError] = useState('')
  const reasonInputRef = useRef(null)

  const [closureModalOpen, setClosureModalOpen] = useState(false)
  const [closureForm, setClosureForm] = useState({
    areaClean: true,
    lotoRemoved: true,
    notes: '',
  })
  const closureFirstInputRef = useRef(null)

  const [passOpen, setPassOpen] = useState(false)
  const passCloseBtnRef = useRef(null)

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const deleteCancelBtnRef = useRef(null)

  const qrMatrix = useMemo(
    () => (permit ? generateVerificationMatrix(permit.id) : []),
    [permit]
  )

  useEffect(() => {
    if (reasonModal) {
      reasonInputRef.current?.focus()
    } else if (closureModalOpen) {
      closureFirstInputRef.current?.focus()
    } else if (passOpen) {
      passCloseBtnRef.current?.focus()
    } else if (deleteConfirmOpen) {
      deleteCancelBtnRef.current?.focus()
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setReasonModal(null)
        setClosureModalOpen(false)
        setPassOpen(false)
        setDeleteConfirmOpen(false)
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [reasonModal, closureModalOpen, passOpen, deleteConfirmOpen])

  if (!permit) {
    return (
      <div className="max-w-xl mx-auto glass-card rounded-3xl p-8 text-center space-y-4">
        <h1 className="text-xl font-semibold">Izin Kerja Tidak Ditemukan</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Kode izin <span className="font-mono">{id}</span> tidak tersedia di
          penyimpanan saat ini.
        </p>
        <Link to="/" className="btn-primary focus-ring">
          Kembali ke Dashboard
        </Link>
      </div>
    )
  }

  const conflicts = detectAreaConflicts(permit, permits)
  const expired = isPermitExpired(permit)
  const latestLog = permit.auditTrail[permit.auditTrail.length - 1]

  const stepperStages = [
    {
      label: 'Diajukan',
      done: permit.status !== 'DRAFT',
      current: permit.status === 'DRAFT',
    },
    {
      label: 'Verifikasi K3 (HSE)',
      done: ['PENDING_MANAGER', 'APPROVED_ACTIVE', 'CLOSED'].includes(
        permit.status
      ),
      current: permit.status === 'PENDING_HSE',
    },
    {
      label: 'ACC Manajer Area',
      done: ['APPROVED_ACTIVE', 'CLOSED'].includes(permit.status),
      current: permit.status === 'PENDING_MANAGER',
    },
    {
      label: 'Izin Aktif',
      done: permit.status === 'CLOSED',
      current: permit.status === 'APPROVED_ACTIVE',
    },
    {
      label: 'Ditutup',
      done: permit.status === 'CLOSED',
      current: permit.status === 'CLOSED',
    },
  ]

  const openReasonModal = (config) => {
    setReasonText('')
    setReasonError('')
    setReasonModal(config)
  }

  const submitReasonModal = (e) => {
    e.preventDefault()
    if (reasonText.trim().length < 10) {
      setReasonError('Catatan alasan wajib diisi minimal 10 karakter.')
      return
    }
    transitionPermit({
      id: permit.id,
      action: reasonModal.action,
      toStatus: reasonModal.toStatus,
      comment: reasonText.trim(),
    })
    setReasonModal(null)
  }

  const handleClosePermit = (e) => {
    e.preventDefault()
    closePermit(permit.id, closureForm)
    setClosureModalOpen(false)
  }

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link to="/" className="btn-glass text-xs sm:text-sm focus-ring">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Kembali ke Dashboard</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {(permit.status === 'APPROVED_ACTIVE' || permit.status === 'CLOSED') && (
            <button
              type="button"
              onClick={() => setPassOpen(true)}
              className="btn-glass text-xs sm:text-sm focus-ring"
            >
              <Printer className="w-4 h-4" strokeWidth={1.5} />
              <span>Digital Safety Pass</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Header & Stepper */}
      <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5 no-print">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium px-2.5 py-1 rounded-lg glass-subtle">
                {permit.id}
              </span>
              {permit.workOrderNo && (
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  WO: {permit.workOrderNo}
                </span>
              )}
              <HazardBadge categoryId={permit.hazardCategory} />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">
              {permit.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              {permit.description}
            </p>
          </div>
          <div className="shrink-0">
            <StatusBadge permit={permit} />
          </div>
        </div>

        {/* Visual Progress Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
          {stepperStages.map((st, idx) => (
            <div
              key={st.label}
              className={`glass-subtle rounded-2xl p-3 flex items-center gap-2.5 ${
                st.current ? 'ring-2 ring-blue-500/75' : ''
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                  st.done
                    ? 'bg-emerald-500 text-white'
                    : st.current
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-400/25 text-slate-500 dark:text-slate-400'
                }`}
              >
                {st.done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </span>
              <span className="text-xs font-medium leading-tight">{st.label}</span>
            </div>
          ))}
        </div>

        {/* Status Feedback Banners */}
        {['REVISION_REQUIRED', 'REJECTED', 'SUSPENDED'].includes(permit.status) &&
          latestLog && (
            <div
              role="alert"
              className={`rounded-2xl p-4 border text-sm space-y-1 ${
                permit.status === 'REVISION_REQUIRED'
                  ? 'bg-amber-500/15 border-amber-500/35 text-amber-950 dark:text-amber-200'
                  : 'bg-rose-500/15 border-rose-500/35 text-rose-950 dark:text-rose-200'
              }`}
            >
              <p className="font-semibold text-xs uppercase tracking-wider">
                Catatan {latestLog.actorName} ({latestLog.actorRole}):
              </p>
              <p>{latestLog.comment}</p>
            </div>
          )}

        {expired && (
          <div
            role="alert"
            className="rounded-2xl p-4 bg-rose-500/15 border border-rose-500/35 text-rose-950 dark:text-rose-200 text-sm flex items-center gap-2.5"
          >
            <Clock className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>
              Masa berlaku izin ini telah melewati batas waktu selesai. Harap
              segera tutup izin atau ajukan perpanjangan baru.
            </span>
          </div>
        )}

        {conflicts.length > 0 && (
          <div
            role="alert"
            className="rounded-2xl p-4 bg-amber-500/15 border border-amber-500/35 text-amber-950 dark:text-amber-200 text-sm space-y-1.5"
          >
            <p className="font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>
                Deteksi Konflik Zona: Ada {conflicts.length} izin lain di zona
                yang sama pada rentang waktu beririsan.
              </span>
            </p>
            <ul className="text-xs list-disc pl-6 space-y-0.5">
              {conflicts.map((c) => (
                <li key={c.id}>
                  <Link to={`/permits/${c.id}`} className="underline font-mono">
                    {c.id}
                  </Link>{' '}
                  — {c.title}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Role-Based Action Panel */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
        <h2 className="text-sm sm:text-base font-medium">Tindakan Persetujuan</h2>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* APPLICANT Actions */}
          {activeRoleId === 'APPLICANT' &&
            ['DRAFT', 'REVISION_REQUIRED', 'SUSPENDED'].includes(permit.status) && (
              <button
                type="button"
                onClick={() => navigate(`/permits/${permit.id}/edit`)}
                className="btn-primary focus-ring"
              >
                <ClipboardEdit className="w-4 h-4" strokeWidth={1.5} />
                <span>Edit &amp; Ajukan Ulang</span>
              </button>
            )}

          {activeRoleId === 'APPLICANT' && permit.status === 'DRAFT' && (
            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="btn-danger focus-ring"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              <span>Hapus Draft</span>
            </button>
          )}

          {activeRoleId === 'APPLICANT' &&
            ['CLOSED', 'REJECTED'].includes(permit.status) && (
              <button
                type="button"
                onClick={() =>
                  navigate('/permits/new', { state: { templatePermit: permit } })
                }
                className="btn-glass focus-ring"
              >
                <Copy className="w-4 h-4" strokeWidth={1.5} />
                <span>Duplikat sebagai Baru</span>
              </button>
            )}

          {activeRoleId === 'APPLICANT' && permit.status === 'APPROVED_ACTIVE' && (
            <button
              type="button"
              onClick={() => setClosureModalOpen(true)}
              className="btn-primary focus-ring"
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
              <span>Tutup Izin (Pekerjaan Selesai)</span>
            </button>
          )}

          {/* HSE Level 1 Actions */}
          {activeRoleId === 'HSE' && permit.status === 'PENDING_HSE' && (
            <>
              <button
                type="button"
                onClick={() =>
                  transitionPermit({
                    id: permit.id,
                    action: 'VERIFIED_HSE',
                    toStatus: 'PENDING_MANAGER',
                    comment:
                      'Checklist mitigasi bahaya & kelengkapan APD telah diverifikasi sesuai standar K3.',
                  })
                }
                className="btn-primary focus-ring"
              >
                <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                <span>Lolos Verifikasi K3</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openReasonModal({
                    action: 'REQUEST_REVISION',
                    toStatus: 'REVISION_REQUIRED',
                    title: 'Minta Revisi Berkas (Petugas K3)',
                    placeholder:
                      'Tuliskan kekurangan APD, mitigasi bahaya, atau jadwal yang harus diperbaiki pelaksana...',
                  })
                }
                className="btn-glass focus-ring"
              >
                <span>Minta Revisi</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openReasonModal({
                    action: 'REJECTED',
                    toStatus: 'REJECTED',
                    title: 'Tolak Izin Kerja (Petugas K3)',
                    placeholder:
                      'Tuliskan alasan keselamatan mengapa izin kerja ini ditolak...',
                  })
                }
                className="btn-danger focus-ring"
              >
                <XCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>Tolak</span>
              </button>
            </>
          )}

          {/* MANAGER Level 2 Actions */}
          {activeRoleId === 'MANAGER' && permit.status === 'PENDING_MANAGER' && (
            <>
              <button
                type="button"
                onClick={() =>
                  transitionPermit({
                    id: permit.id,
                    action: 'APPROVED_FINAL',
                    toStatus: 'APPROVED_ACTIVE',
                    comment:
                      'Disetujui Manajer Area. Izin kerja aktif sesuai jadwal dan ketentuan keselamatan.',
                  })
                }
                className="btn-primary focus-ring"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                <span>Setujui &amp; Terbitkan Izin</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openReasonModal({
                    action: 'REQUEST_REVISION',
                    toStatus: 'REVISION_REQUIRED',
                    title: 'Minta Revisi Berkas (Manajer Area)',
                    placeholder:
                      'Tuliskan catatan penyesuaian operasional yang diperlukan...',
                  })
                }
                className="btn-glass focus-ring"
              >
                <span>Minta Revisi</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openReasonModal({
                    action: 'REJECTED',
                    toStatus: 'REJECTED',
                    title: 'Tolak Izin Kerja (Manajer Area)',
                    placeholder:
                      'Tuliskan alasan penolakan final dari Manajer Area...',
                  })
                }
                className="btn-danger focus-ring"
              >
                <XCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>Tolak</span>
              </button>
            </>
          )}

          {/* Emergency Suspend for HSE or Manager on Active Permit */}
          {(activeRoleId === 'HSE' || activeRoleId === 'MANAGER') &&
            permit.status === 'APPROVED_ACTIVE' && (
              <button
                type="button"
                onClick={() =>
                  openReasonModal({
                    action: 'SUSPENDED',
                    toStatus: 'SUSPENDED',
                    title: 'Hentikan Darurat (Suspend Izin)',
                    placeholder:
                      'Jelaskan kondisi tidak aman atau pelanggaran K3 yang ditemukan di lapangan...',
                  })
                }
                className="btn-danger focus-ring"
              >
                <OctagonAlert className="w-4 h-4" strokeWidth={1.5} />
                <span>Suspend Darurat</span>
              </button>
            )}

          {/* Recovery Actions for SUSPENDED Permit (HSE / MANAGER) */}
          {(activeRoleId === 'HSE' || activeRoleId === 'MANAGER') &&
            permit.status === 'SUSPENDED' && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    openReasonModal({
                      action: 'REINSTATED',
                      toStatus: 'APPROVED_ACTIVE',
                      title: 'Aktifkan Kembali Izin Kerja',
                      placeholder:
                        'Jelaskan hasil inspeksi lapangan bahwa kondisi sudah aman untuk melanjutkan pekerjaan...',
                    })
                  }
                  className="btn-primary focus-ring"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                  <span>Aktifkan Kembali</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openReasonModal({
                      action: 'REJECTED',
                      toStatus: 'REJECTED',
                      title: 'Tolak Permanen Izin Kerja',
                      placeholder:
                        'Tuliskan alasan kenapa pekerjaan tidak dapat dilanjutkan kembali...',
                    })
                  }
                  className="btn-danger focus-ring"
                >
                  <XCircle className="w-4 h-4" strokeWidth={1.5} />
                  <span>Tolak Permanen</span>
                </button>
              </>
            )}

          {activeRoleId === 'AUDITOR' && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              Mode Auditor hanya dapat memantau (read-only).
            </span>
          )}

          {activeRoleId !== 'AUDITOR' &&
            !(
              (activeRoleId === 'APPLICANT' &&
                [
                  'DRAFT',
                  'REVISION_REQUIRED',
                  'SUSPENDED',
                  'APPROVED_ACTIVE',
                  'CLOSED',
                  'REJECTED',
                ].includes(permit.status)) ||
              (activeRoleId === 'HSE' &&
                ['PENDING_HSE', 'APPROVED_ACTIVE', 'SUSPENDED'].includes(
                  permit.status
                )) ||
              (activeRoleId === 'MANAGER' &&
                ['PENDING_MANAGER', 'APPROVED_ACTIVE', 'SUSPENDED'].includes(
                  permit.status
                ))
            ) && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {permit.status === 'PENDING_HSE' &&
                  'Menunggu verifikasi Level 1 oleh Petugas K3 (HSE).'}
                {permit.status === 'PENDING_MANAGER' &&
                  'Menunggu persetujuan final Level 2 oleh Manajer Area.'}
                {permit.status === 'APPROVED_ACTIVE' &&
                  'Izin sedang aktif. Penutupan dilakukan oleh Pelaksana.'}
                {(permit.status === 'DRAFT' ||
                  permit.status === 'REVISION_REQUIRED') &&
                  'Menunggu pembaruan berkas oleh Pelaksana.'}
                {(permit.status === 'CLOSED' || permit.status === 'REJECTED') &&
                  'Berkas telah berstatus final.'}
              </span>
            )}
        </div>
      </section>

      {/* Two-Column Details & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 no-print">
        <section className="lg:col-span-2 glass-card rounded-3xl p-5 sm:p-6 space-y-5">
          <h2 className="text-base sm:text-lg font-medium">
            Informasi Operasional &amp; Checklist K3
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="glass-subtle rounded-2xl p-3.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} /> Zona Area
              </span>
              <p className="font-medium mt-1">{permit.zoneName}</p>
            </div>
            <div className="glass-subtle rounded-2xl p-3.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" strokeWidth={1.5} /> Pelaksana &amp;
                Tim
              </span>
              <p className="font-medium mt-1">
                {permit.applicantName} ({permit.teamCount} pekerja)
              </p>
            </div>
            <div className="glass-subtle rounded-2xl p-3.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} /> Waktu Mulai
              </span>
              <p className="font-medium mt-1">
                {formatDateTimeID(permit.startTime)}
              </p>
            </div>
            <div className="glass-subtle rounded-2xl p-3.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.5} /> Waktu Selesai
              </span>
              <p className="font-medium mt-1">
                {formatDateTimeID(permit.endTime)}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-medium">
              Checklist Mitigasi Bahaya &amp; APD
            </h3>
            <ul className="space-y-2">
              {permit.safetyChecklist.map((chk) => (
                <li
                  key={chk.id}
                  className="glass-subtle rounded-2xl px-3.5 py-3 flex items-start gap-3 text-sm"
                >
                  <CheckCircle2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      chk.checked
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-500'
                    }`}
                    strokeWidth={1.75}
                  />
                  <div className="flex-1">
                    <span>{chk.label}</span>
                    {chk.critical && (
                      <span className="ml-2 text-[10px] font-medium px-2 py-0.5 rounded-full bg-rose-500/12 text-rose-700 dark:text-rose-300">
                        Kritis
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {permit.status === 'CLOSED' && permit.closureChecklist && (
            <div className="space-y-2.5 pt-2 border-t border-slate-300/35 dark:border-white/10">
              <h3 className="text-sm font-medium">
                Verifikasi Penutupan Pekerjaan
              </h3>
              <div className="glass-subtle rounded-2xl p-4 space-y-2 text-xs sm:text-sm">
                <p className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      permit.closureChecklist.areaClean
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span>Area kerja bersih &amp; bebas sisa material</span>
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      permit.closureChecklist.lotoRemoved
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span>Alat kerja, barikade, &amp; LOTO telah dinormalkan</span>
                </p>
                {permit.closureChecklist.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                    <strong>Catatan Pasca-Kerja:</strong>{' '}
                    {permit.closureChecklist.notes}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Audit Trail */}
        <section className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-medium">
            Jejak Audit (Audit Trail)
          </h2>

          <ol className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-slate-300/60 dark:before:bg-white/15">
            {permit.auditTrail.map((log) => (
              <li key={log.id} className="relative pl-8">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white/60 dark:ring-slate-900/80 absolute left-[7px] top-1.5" />
                <div className="glass-subtle rounded-2xl p-3 space-y-1">
                  <p className="text-xs font-semibold">
                    {ACTION_LABELS[log.action] || log.action}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {log.actorName} ({log.actorRole}) •{' '}
                    {formatDateTimeID(log.timestamp)}
                  </p>
                  {log.comment && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 pt-1">
                      {log.comment}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Reason Modal (Revision / Reject / Suspend) */}
      {reasonModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reason-modal-title"
          onClick={() => setReasonModal(null)}
        >
          <form
            onSubmit={submitReasonModal}
            onClick={(e) => e.stopPropagation()}
            className="glass-elevated w-full max-w-md rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="reason-modal-title" className="text-lg font-semibold">
                {reasonModal.title}
              </h2>
              <button
                type="button"
                onClick={() => setReasonModal(null)}
                aria-label="Tutup modal"
                className="btn-glass p-2 min-h-[36px] rounded-xl focus-ring"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reason-input" className="block text-sm font-medium">
                Catatan / Alasan Resmi <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="reason-input"
                ref={reasonInputRef}
                rows={4}
                value={reasonText}
                onChange={(e) => {
                  setReasonText(e.target.value)
                  setReasonError('')
                }}
                placeholder={reasonModal.placeholder}
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring"
              />
              {reasonError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {reasonError}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReasonModal(null)}
                className="btn-glass focus-ring"
              >
                Batal
              </button>
              <button type="submit" className="btn-primary focus-ring">
                Konfirmasi Keputusan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Closure Modal */}
      {closureModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="closure-modal-title"
          onClick={() => setClosureModalOpen(false)}
        >
          <form
            onSubmit={handleClosePermit}
            onClick={(e) => e.stopPropagation()}
            className="glass-elevated w-full max-w-md rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="closure-modal-title" className="text-lg font-semibold">
                Penutupan Izin Kerja ({permit.id})
              </h2>
              <button
                type="button"
                onClick={() => setClosureModalOpen(false)}
                aria-label="Tutup modal"
                className="btn-glass p-2 min-h-[36px] rounded-xl focus-ring"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <label className="glass-subtle rounded-xl p-3 flex items-center gap-2.5 cursor-pointer">
                <input
                  ref={closureFirstInputRef}
                  type="checkbox"
                  checked={closureForm.areaClean}
                  onChange={(e) =>
                    setClosureForm((p) => ({ ...p, areaClean: e.target.checked }))
                  }
                  required
                  className="w-4 h-4 accent-blue-600"
                />
                <span>Area kerja telah dibersihkan dan bebas sisa material</span>
              </label>

              <label className="glass-subtle rounded-xl p-3 flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={closureForm.lotoRemoved}
                  onChange={(e) =>
                    setClosureForm((p) => ({
                      ...p,
                      lotoRemoved: e.target.checked,
                    }))
                  }
                  required
                  className="w-4 h-4 accent-blue-600"
                />
                <span>
                  Seluruh alat kerja, barikade, dan isolasi LOTO telah
                  dinormalkan
                </span>
              </label>

              <div className="space-y-1">
                <label htmlFor="closure-notes" className="text-xs font-medium">
                  Catatan Pasca-Kerja (Opsional)
                </label>
                <textarea
                  id="closure-notes"
                  rows={2}
                  value={closureForm.notes}
                  onChange={(e) =>
                    setClosureForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Contoh: Pemantauan 30 menit pasca-las aman."
                  className="glass-subtle w-full rounded-xl px-3 py-2 text-sm focus-ring"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClosureModalOpen(false)}
                className="btn-glass focus-ring"
              >
                Batal
              </button>
              <button type="submit" className="btn-primary focus-ring">
                Tutup Izin Permanen
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Digital Safety Pass Modal */}
      {passOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pass-modal-title"
          onClick={() => setPassOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-elevated w-full max-w-lg rounded-3xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-300/40 dark:border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Digital Safety Pass — SafeGate PTW
                </p>
                <h2 id="pass-modal-title" className="text-lg font-semibold mt-0.5">
                  {permit.id}
                </h2>
              </div>
              <button
                ref={passCloseBtnRef}
                type="button"
                onClick={() => setPassOpen(false)}
                aria-label="Tutup kartu izin"
                className="btn-glass p-2 min-h-[36px] rounded-xl no-print focus-ring"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="font-semibold block">{permit.title}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge permit={permit} />
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border border-blue-500/35 bg-blue-500/12 text-blue-700 dark:text-blue-300">
                      <ShieldCheck className="w-3 h-3" strokeWidth={1.75} />
                      VERIFIED L1 &amp; L2
                    </span>
                  </div>
                </div>

                {/* Offline Deterministic Verification QR Matrix */}
                <div
                  className="glass-subtle p-2 rounded-xl shrink-0 text-center"
                  title={`Kode Verifikasi ${permit.id}`}
                >
                  <svg
                    width="54"
                    height="54"
                    viewBox="0 0 9 9"
                    className="text-slate-900 dark:text-slate-100"
                    role="img"
                    aria-label={`Kode verifikasi visual ${permit.id}`}
                  >
                    {qrMatrix.map((row, rIdx) =>
                      row.map((filled, cIdx) =>
                        filled ? (
                          <rect
                            key={`${rIdx}-${cIdx}`}
                            x={cIdx}
                            y={rIdx}
                            width="0.92"
                            height="0.92"
                            rx="0.12"
                            fill="currentColor"
                          />
                        ) : null
                      )
                    )}
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 glass-subtle rounded-2xl p-4 text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Zona:</span>
                  <p className="font-medium mt-0.5">{permit.zoneName}</p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    Pelaksana:
                  </span>
                  <p className="font-medium mt-0.5">
                    {permit.applicantName} ({permit.teamCount} org)
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    Berlaku Mulai:
                  </span>
                  <p className="font-medium mt-0.5">
                    {formatDateTimeID(permit.startTime)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    Berakhir Pada:
                  </span>
                  <p className="font-medium mt-0.5">
                    {formatDateTimeID(permit.endTime)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    Verifikator K3:
                  </span>
                  <p className="font-medium mt-0.5">
                    {permit.hseReviewer || '-'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">
                    Manajer Area:
                  </span>
                  <p className="font-medium mt-0.5">
                    {permit.managerApprover || '-'}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Checklist Mitigasi K3 terpenuhi:{' '}
                <strong>
                  {permit.safetyChecklist.filter((c) => c.checked).length}/
                  {permit.safetyChecklist.length} item
                </strong>
              </p>
            </div>

            <div className="flex justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => setPassOpen(false)}
                className="btn-glass focus-ring"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary focus-ring"
              >
                <Printer className="w-4 h-4" strokeWidth={1.5} />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Draft Confirmation Modal */}
      {deleteConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => setDeleteConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-elevated w-full max-w-sm rounded-3xl p-6 space-y-4"
          >
            <h2 id="delete-modal-title" className="text-lg font-semibold">
              Hapus Draft {permit.id}?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Draft izin kerja ini akan dihapus permanen dari penyimpanan lokal.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                ref={deleteCancelBtnRef}
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="btn-glass focus-ring"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteDraft(permit.id)
                  setDeleteConfirmOpen(false)
                  navigate('/')
                }}
                className="btn-danger focus-ring"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
