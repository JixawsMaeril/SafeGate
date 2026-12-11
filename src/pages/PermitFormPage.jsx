import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Save,
  Send,
} from 'lucide-react'
import HazardBadge from '../components/HazardBadge'
import { useApp } from '../context/appContextObject'
import { HAZARD_CATEGORIES, ZONES } from '../data/seedData'
import {
  buildDefaultChecklist,
  detectAreaConflicts,
  formatDateTimeID,
} from '../utils/permitUtils'

function getDefaultTimes() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const datePart = tomorrow.toISOString().slice(0, 10)
  return {
    startTime: `${datePart}T08:00`,
    endTime: `${datePart}T17:00`,
  }
}

export default function PermitFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { permits, activeRole, createPermit, updateAndResubmitPermit } = useApp()

  const existing = useMemo(
    () => (id ? permits.find((p) => p.id === id) : null),
    [id, permits]
  )
  const isEditMode = Boolean(existing)
  const templatePermit = !isEditMode ? location.state?.templatePermit : null

  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState(() => {
    if (existing) {
      return {
        title: existing.title,
        workOrderNo: existing.workOrderNo || '',
        description: existing.description,
        hazardCategory: existing.hazardCategory,
        zoneId: existing.zoneId,
        applicantName: existing.applicantName,
        teamCount: existing.teamCount,
        startTime: existing.startTime,
        endTime: existing.endTime,
        safetyChecklist: existing.safetyChecklist,
        safetyDeclaration: Boolean(
          existing.safetyDeclaration ?? existing.status !== 'DRAFT'
        ),
      }
    }
    const defaults = getDefaultTimes()
    if (templatePermit) {
      return {
        title: templatePermit.title,
        workOrderNo: '',
        description: templatePermit.description,
        hazardCategory: templatePermit.hazardCategory,
        zoneId: templatePermit.zoneId,
        applicantName: activeRole.actorName || templatePermit.applicantName,
        teamCount: templatePermit.teamCount || 2,
        startTime: defaults.startTime,
        endTime: defaults.endTime,
        safetyChecklist: buildDefaultChecklist(templatePermit.hazardCategory),
        safetyDeclaration: false,
      }
    }
    return {
      title: '',
      workOrderNo: '',
      description: '',
      hazardCategory: 'hot_work',
      zoneId: ZONES[0].id,
      applicantName: activeRole.actorName || 'Budi Santoso',
      teamCount: 2,
      startTime: defaults.startTime,
      endTime: defaults.endTime,
      safetyChecklist: buildDefaultChecklist('hot_work'),
      safetyDeclaration: false,
    }
  })

  useEffect(() => {
    if (id && !existing) {
      navigate('/', { replace: true })
    }
  }, [id, existing, navigate])

  const conflicts = useMemo(() => {
    return detectAreaConflicts(
      {
        id: existing?.id || 'NEW',
        zoneId: form.zoneId,
        startTime: form.startTime,
        endTime: form.endTime,
      },
      permits
    )
  }, [existing, form.zoneId, form.startTime, form.endTime, permits])

  const selectedZone = ZONES.find((z) => z.id === form.zoneId)

  const handleHazardChange = (newCategory) => {
    setForm((prev) => ({
      ...prev,
      hazardCategory: newCategory,
      safetyChecklist: buildDefaultChecklist(newCategory),
    }))
    setErrors((prev) => ({ ...prev, checklist: undefined }))
  }

  const toggleChecklistItem = (itemId) => {
    setForm((prev) => ({
      ...prev,
      safetyChecklist: prev.safetyChecklist.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
    }))
    setErrors((prev) => ({ ...prev, checklist: undefined }))
  }

  const validateStep1 = () => {
    const nextErrors = {}
    if (!form.title.trim() || form.title.trim().length < 5) {
      nextErrors.title = 'Judul pekerjaan wajib diisi (minimal 5 karakter).'
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      nextErrors.description =
        'Deskripsi lingkup pekerjaan minimal 10 karakter.'
    }
    if (!form.applicantName.trim()) {
      nextErrors.applicantName = 'Nama penanggung jawab pelaksana wajib diisi.'
    }
    if (!form.teamCount || Number(form.teamCount) < 1) {
      nextErrors.teamCount = 'Jumlah pekerja minimal 1 orang.'
    }
    if (!form.startTime) {
      nextErrors.startTime = 'Waktu mulai wajib diisi.'
    }
    if (!form.endTime) {
      nextErrors.endTime = 'Waktu selesai wajib diisi.'
    }
    if (form.startTime && form.endTime) {
      if (new Date(form.endTime).getTime() <= new Date(form.startTime).getTime()) {
        nextErrors.endTime = 'Waktu selesai harus lebih akhir dari waktu mulai.'
      }
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const validateStep2 = () => {
    const missingCritical = form.safetyChecklist.filter(
      (item) => item.critical && !item.checked
    )
    if (missingCritical.length > 0) {
      setErrors({
        checklist: `Masih ada ${missingCritical.length} syarat K3 wajib (kritis) yang belum dicentang.`,
      })
      return false
    }
    if (!form.safetyDeclaration) {
      setErrors({
        declaration:
          'Harap centang pernyataan kepatuhan keselamatan (Safety Declaration).',
      })
      return false
    }
    setErrors({})
    return true
  }

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    } else if (step === 2 && validateStep2()) {
      setStep(3)
    }
  }

  const handleSave = (submitNow) => {
    if (!validateStep1()) {
      setStep(1)
      return
    }
    if (submitNow && !validateStep2()) {
      setStep(2)
      return
    }

    const payload = {
      ...form,
      teamCount: Number(form.teamCount),
      zoneName: selectedZone?.name || '',
    }

    if (isEditMode) {
      updateAndResubmitPermit(existing.id, payload, submitNow)
      navigate(`/permits/${existing.id}`)
    } else {
      const created = createPermit(payload, submitNow)
      navigate(`/permits/${created.id}`)
    }
  }

  const stepsMeta = [
    { num: 1, title: 'Detail & Lokasi' },
    { num: 2, title: 'Checklist K3 & APD' },
    { num: 3, title: 'Tinjau & Kirim' },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          to={isEditMode ? `/permits/${existing.id}` : '/'}
          className="btn-glass text-xs sm:text-sm focus-ring"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Kembali</span>
        </Link>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {isEditMode ? `Revisi / Edit ${existing.id}` : 'Pengajuan Izin Kerja Baru'}
        </span>
      </div>

      {/* Stepper Header */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight">
            {isEditMode
              ? 'Perbarui Pengajuan PTW'
              : 'Pengajuan Permit-to-Work'}
          </h1>
        </div>

        <nav aria-label="Tahapan formulir" className="grid grid-cols-3 gap-2 sm:gap-3">
          {stepsMeta.map((s) => {
            const active = step === s.num
            const completed = step > s.num
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num < step) setStep(s.num)
                }}
                className={`glass-subtle rounded-2xl px-3 py-2.5 text-left flex items-center gap-2.5 transition-all focus-ring ${
                  active
                    ? 'ring-2 ring-blue-500/80 bg-blue-500/10'
                    : completed
                      ? 'opacity-90 cursor-pointer'
                      : 'opacity-65 cursor-default'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                    completed
                      ? 'bg-emerald-500 text-white'
                      : active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-400/25 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {completed ? <Check className="w-3.5 h-3.5" /> : s.num}
                </span>
                <span className="text-xs sm:text-sm font-medium truncate">
                  {s.title}
                </span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Step 1: Job Details & Area */}
      {step === 1 && (
        <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="ptw-title" className="block text-sm font-medium">
                Judul Pekerjaan <span className="text-rose-500">*</span>
              </label>
              <input
                id="ptw-title"
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'err-title' : undefined}
                placeholder="Contoh: Pengelasan Pipa Pendingin Jalur 2"
                className={`glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring ${
                  errors.title ? 'border-rose-500/70' : ''
                }`}
              />
              {errors.title && (
                <p id="err-title" className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ptw-wo" className="block text-sm font-medium">
                No. Work Order (Opsional)
              </label>
              <input
                id="ptw-wo"
                type="text"
                value={form.workOrderNo}
                onChange={(e) =>
                  setForm((p) => ({ ...p, workOrderNo: e.target.value }))
                }
                placeholder="WO-2026-..."
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm font-mono focus-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ptw-desc" className="block text-sm font-medium">
              Deskripsi &amp; Lingkup Pekerjaan{' '}
              <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="ptw-desc"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'err-desc' : undefined}
              placeholder="Jelaskan metode kerja, peralatan utama, dan bagian fasilitas yang dikerjakan..."
              className={`glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring ${
                errors.description ? 'border-rose-500/70' : ''
              }`}
            />
            {errors.description && (
              <p id="err-desc" className="text-xs text-rose-600 dark:text-rose-400">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ptw-hazard" className="block text-sm font-medium">
                Kategori Risiko Pekerjaan <span className="text-rose-500">*</span>
              </label>
              <select
                id="ptw-hazard"
                value={form.hazardCategory}
                onChange={(e) => handleHazardChange(e.target.value)}
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring cursor-pointer"
              >
                {Object.values(HAZARD_CATEGORIES).map((cat) => (
                  <option
                    key={cat.id}
                    value={cat.id}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ptw-zone" className="block text-sm font-medium">
                Zona / Area Kerja <span className="text-rose-500">*</span>
              </label>
              <select
                id="ptw-zone"
                value={form.zoneId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, zoneId: e.target.value }))
                }
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring cursor-pointer"
              >
                {ZONES.map((z) => (
                  <option
                    key={z.id}
                    value={z.id}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {z.name} ({z.riskNote})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ptw-applicant" className="block text-sm font-medium">
                Penanggung Jawab Pelaksana{' '}
                <span className="text-rose-500">*</span>
              </label>
              <input
                id="ptw-applicant"
                type="text"
                value={form.applicantName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, applicantName: e.target.value }))
                }
                aria-invalid={Boolean(errors.applicantName)}
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring"
              />
              {errors.applicantName && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.applicantName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ptw-team" className="block text-sm font-medium">
                Jumlah Pekerja Terlibat <span className="text-rose-500">*</span>
              </label>
              <input
                id="ptw-team"
                type="number"
                min={1}
                max={50}
                value={form.teamCount}
                onChange={(e) =>
                  setForm((p) => ({ ...p, teamCount: e.target.value }))
                }
                aria-invalid={Boolean(errors.teamCount)}
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring"
              />
              {errors.teamCount && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.teamCount}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ptw-start" className="block text-sm font-medium">
                Waktu Mulai <span className="text-rose-500">*</span>
              </label>
              <input
                id="ptw-start"
                type="datetime-local"
                value={form.startTime}
                onChange={(e) =>
                  setForm((p) => ({ ...p, startTime: e.target.value }))
                }
                aria-invalid={Boolean(errors.startTime)}
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring"
              />
              {errors.startTime && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.startTime}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ptw-end" className="block text-sm font-medium">
                Waktu Selesai <span className="text-rose-500">*</span>
              </label>
              <input
                id="ptw-end"
                type="datetime-local"
                value={form.endTime}
                onChange={(e) =>
                  setForm((p) => ({ ...p, endTime: e.target.value }))
                }
                aria-invalid={Boolean(errors.endTime)}
                className="glass-subtle w-full rounded-xl px-3.5 py-2.5 text-sm focus-ring"
              />
              {errors.endTime && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {errors.endTime}
                </p>
              )}
            </div>
          </div>

          {/* Real-time Area Conflict Alert */}
          {conflicts.length > 0 && (
            <div
              role="alert"
              className="rounded-2xl p-4 bg-amber-500/15 border border-amber-500/35 text-amber-950 dark:text-amber-200 space-y-2"
            >
              <div className="flex items-center gap-2 font-medium text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>
                  Peringatan Konflik Zona ({conflicts.length} pekerjaan berisisan)
                </span>
              </div>
              <p className="text-xs opacity-90">
                Di zona <strong>{selectedZone?.name}</strong> pada rentang waktu
                yang sama sudah terdapat izin aktif/menunggu:
              </p>
              <ul className="text-xs list-disc pl-5 space-y-1">
                {conflicts.map((c) => (
                  <li key={c.id}>
                    <span className="font-mono">{c.id}</span> — {c.title} (
                    {formatDateTimeID(c.startTime)} s/d{' '}
                    {formatDateTimeID(c.endTime)})
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="btn-glass focus-ring"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              <span>Simpan Draft</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary focus-ring"
            >
              <span>Lanjut ke Checklist K3</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </section>
      )}

      {/* Step 2: Dynamic Safety Checklist */}
      {step === 2 && (
        <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-medium">
              Checklist Mitigasi Bahaya &amp; APD
            </h2>
            <HazardBadge categoryId={form.hazardCategory} />
          </div>

          <div className="space-y-2.5">
            {form.safetyChecklist.map((item) => (
              <label
                key={item.id}
                className={`glass-subtle rounded-2xl p-4 flex items-start gap-3 cursor-pointer transition-colors hover:bg-white/55 dark:hover:bg-slate-800/70 ${
                  item.checked ? 'ring-1 ring-emerald-500/40' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleChecklistItem(item.id)}
                  className="mt-0.5 w-4 h-4 rounded accent-blue-600 focus-ring cursor-pointer"
                />
                <div className="flex-1 text-sm">
                  <span className="font-medium">{item.label}</span>
                  <div className="mt-1">
                    {item.critical ? (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25">
                        Wajib (Kritis)
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-500/12 text-slate-600 dark:text-slate-400">
                        Rekomendasi
                      </span>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </div>

          {errors.checklist && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-600 dark:text-rose-400 glass-subtle rounded-xl px-3.5 py-2.5 border-rose-500/40"
            >
              {errors.checklist}
            </p>
          )}

          {/* Safety Declaration Checkbox */}
          <div className="pt-2 border-t border-slate-300/35 dark:border-white/10 space-y-2">
            <label
              className={`glass-subtle rounded-2xl p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                form.safetyDeclaration ? 'ring-1 ring-blue-500/50' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={form.safetyDeclaration}
                onChange={(e) => {
                  setForm((p) => ({ ...p, safetyDeclaration: e.target.checked }))
                  setErrors((p) => ({ ...p, declaration: undefined }))
                }}
                aria-invalid={Boolean(errors.declaration)}
                className="mt-0.5 w-4 h-4 rounded accent-blue-600 focus-ring cursor-pointer"
              />
              <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong>Deklarasi Kepatuhan K3 (Safety Declaration):</strong> Saya
                menyatakan seluruh mitigasi bahaya di atas telah disiapkan dengan
                benar dan seluruh pekerja wajib mematuhi prosedur keselamatan
                selama pekerjaan berlangsung.
              </span>
            </label>
            {errors.declaration && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.declaration}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-glass focus-ring"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>Kembali</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary focus-ring"
            >
              <span>Tinjau Ringkasan</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </section>
      )}

      {/* Step 3: Summary & Submit */}
      {step === 3 && (
        <section className="glass-card rounded-3xl p-5 sm:p-7 space-y-5">
          <h2 className="text-base sm:text-lg font-medium">
            Ringkasan Pengajuan
          </h2>

          <div className="glass-subtle rounded-2xl p-4 sm:p-5 space-y-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-base">{form.title}</h3>
              <HazardBadge categoryId={form.hazardCategory} />
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
              {form.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-300/30 dark:border-white/10 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Zona Kerja:</span>
                <p className="font-medium mt-0.5">{selectedZone?.name}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">
                  Pelaksana &amp; Tim:
                </span>
                <p className="font-medium mt-0.5">
                  {form.applicantName} ({form.teamCount} pekerja)
                </p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Waktu Mulai:</span>
                <p className="font-medium mt-0.5">{formatDateTimeID(form.startTime)}</p>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Waktu Selesai:</span>
                <p className="font-medium mt-0.5">{formatDateTimeID(form.endTime)}</p>
              </div>
            </div>
          </div>

          <div className="glass-subtle rounded-2xl p-4 space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Status Checklist K3 ({form.safetyChecklist.filter((c) => c.checked).length}/
              {form.safetyChecklist.length} terpenuhi)
            </p>
            <ul className="space-y-1.5 text-xs">
              {form.safetyChecklist.map((c) => (
                <li key={c.id} className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      c.checked
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-400'
                    }`}
                    strokeWidth={1.5}
                  />
                  <span className={c.checked ? '' : 'text-slate-400 line-through'}>
                    {c.label}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs pt-2 border-t border-slate-300/30 dark:border-white/10 text-emerald-700 dark:text-emerald-300 font-medium">
              {form.safetyDeclaration
                ? '✓ Deklarasi kepatuhan K3 telah disetujui pelaksana.'
                : 'Belum menyetujui deklarasi kepatuhan K3 (hanya bisa disimpan sebagai Draft).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-glass focus-ring"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>Kembali</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="btn-glass focus-ring"
              >
                <Save className="w-4 h-4" strokeWidth={1.5} />
                <span>Simpan Draft</span>
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="btn-primary focus-ring"
              >
                <Send className="w-4 h-4" strokeWidth={1.5} />
                <span>Ajukan ke Petugas K3</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
