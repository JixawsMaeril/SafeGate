import { useEffect, useRef } from 'react'
import { CheckCircle2, ClipboardCheck, ShieldCheck, UserCheck, X } from 'lucide-react'

export default function GuideModal({ open, onClose }) {
  const closeBtnRef = useRef(null)

  useEffect(() => {
    if (!open) return
    closeBtnRef.current?.focus()
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-elevated w-full max-w-xl rounded-3xl p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-blue-600 dark:text-blue-400">
              Panduan Uji Alur (1 Menit)
            </p>
            <h2 id="guide-modal-title" className="text-xl font-semibold mt-1">
              Simulasi Tata Kelola Multi-Level Approval
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="btn-glass p-2 min-h-[36px] rounded-xl focus-ring"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <li className="glass-subtle rounded-2xl p-3.5 flex gap-3">
            <ClipboardCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                1. Role Pelaksana — Ajukan atau Revisi Izin
              </p>
              <p className="text-xs mt-0.5 text-slate-600 dark:text-slate-400">
                Klik <strong>+ Ajukan Izin</strong>, pilih zona &amp; jadwal (coba buat bertabrakan dengan <em>Gardu Listrik Utama</em> untuk melihat Deteksi Konflik Area), lalu lengkapi checklist K3 dan kirim.
              </p>
            </div>
          </li>
          <li className="glass-subtle rounded-2xl p-3.5 flex gap-3">
            <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                2. Role Petugas K3 (HSE) — Verifikasi Level 1
              </p>
              <p className="text-xs mt-0.5 text-slate-600 dark:text-slate-400">
                Ganti peran di header ke <strong>Petugas K3</strong>, buka izin berstatus <em>Menunggu K3</em>, lalu pilih <strong>Lolos Verifikasi K3</strong> atau uji fitur <strong>Minta Revisi</strong> (wajib isi catatan).
              </p>
            </div>
          </li>
          <li className="glass-subtle rounded-2xl p-3.5 flex gap-3">
            <UserCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                3. Role Manajer Area — Persetujuan Final Level 2
              </p>
              <p className="text-xs mt-0.5 text-slate-600 dark:text-slate-400">
                Ganti peran ke <strong>Manajer Area</strong>, buka izin berstatus <em>Menunggu Manajer</em>, lalu terbitkan izin aktif atau pantau kartu <em>Digital Safety Pass</em> siap cetak.
              </p>
            </div>
          </li>
          <li className="glass-subtle rounded-2xl p-3.5 flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                4. Tutup Pekerjaan &amp; Audit Trail
              </p>
              <p className="text-xs mt-0.5 text-slate-600 dark:text-slate-400">
                Kembali ke <strong>Pelaksana</strong> pada izin berstatus <em>Izin Aktif</em> untuk menutup izin pasca-kerja. Seluruh jejak waktu tercatat otomatis di <em>Audit Trail</em>.
              </p>
            </div>
          </li>
        </ol>

        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="btn-primary focus-ring">
            Mengerti, Mulai Uji
          </button>
        </div>
      </div>
    </div>
  )
}
