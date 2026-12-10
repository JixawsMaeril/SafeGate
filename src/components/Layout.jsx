import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  CheckCircle2,
  HelpCircle,
  Info,
  Moon,
  Plus,
  RotateCcw,
  Shield,
  Sun,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { ROLES } from '../data/seedData'
import { countPendingTasksForRole } from '../utils/permitUtils'
import GuideModal from './GuideModal'

export default function Layout({ children }) {
  const {
    permits,
    activeRole,
    activeRoleId,
    theme,
    toast,
    toggleTheme,
    switchRole,
    resetDemoData,
    dismissToast,
  } = useApp()
  const [guideOpen, setGuideOpen] = useState(false)
  const location = useLocation()

  const pendingCount = countPendingTasksForRole(activeRoleId, permits)

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden">
      {/* Ambient Decorative Orbs (Minimal Glassmorphism depth) */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10 no-print"
        aria-hidden="true"
      >
        <div className="absolute -top-28 -left-24 w-80 h-80 rounded-full bg-blue-300/35 dark:bg-blue-600/15 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-sky-200/40 dark:bg-sky-500/10 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 w-80 h-80 rounded-full bg-white/50 dark:bg-indigo-500/10 blur-3xl" />
      </div>

      {/* Skip Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-primary"
      >
        Lewati ke konten utama
      </a>

      {/* Sticky Glass Topbar */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 no-print">
        <div className="max-w-7xl mx-auto glass-elevated rounded-2xl px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl focus-ring pr-2"
            >
              <div className="w-10 h-10 rounded-xl glass-subtle flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Shield className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-base tracking-tight">
                    SafeGate PTW
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-medium tracking-wider uppercase px-2 py-0.5 rounded-full glass-subtle text-slate-600 dark:text-slate-300">
                    K3 Governance
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Clean. Calm. Clear.
                </p>
              </div>
            </Link>

            {/* Mobile Utility Buttons */}
            <div className="flex lg:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
                }
                className="btn-glass p-2 min-h-[38px] rounded-xl focus-ring"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                aria-label="Panduan uji alur"
                className="btn-glass p-2 min-h-[38px] rounded-xl focus-ring"
              >
                <HelpCircle className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Role Switcher + Actions */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <label
                htmlFor="role-switcher"
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hidden sm:inline"
              >
                Peran Aktif:
              </label>
              <select
                id="role-switcher"
                value={activeRoleId}
                onChange={(e) => switchRole(e.target.value)}
                className="glass-subtle rounded-xl px-3 py-2 text-xs sm:text-sm font-medium focus-ring cursor-pointer min-h-[40px] flex-1 sm:flex-initial"
              >
                {ROLES.map((role) => (
                  <option
                    key={role.id}
                    value={role.id}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {role.label} ({role.actorName})
                  </option>
                ))}
              </select>
              {pendingCount > 0 && (
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 whitespace-nowrap"
                  title="Jumlah izin yang membutuhkan aksi peran ini"
                >
                  {pendingCount} Tugas
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {activeRoleId === 'APPLICANT' && location.pathname !== '/permits/new' && (
                <Link to="/permits/new" className="btn-primary focus-ring text-xs sm:text-sm">
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                  <span>Ajukan Izin</span>
                </Link>
              )}

              <button
                type="button"
                onClick={resetDemoData}
                title="Kembalikan data demo ke kondisi awal"
                className="btn-glass px-3 text-xs focus-ring"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span className="hidden xl:inline">Reset Demo</span>
              </button>

              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="hidden lg:inline-flex btn-glass px-3 text-xs focus-ring"
              >
                <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Panduan Uji</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
                }
                className="hidden lg:inline-flex btn-glass p-2 rounded-xl focus-ring"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Moon className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Role Context Strip */}
        <div className="max-w-7xl mx-auto mt-2 px-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <p className="truncate">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {activeRole.label}:
            </span>{' '}
            {activeRole.description}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 px-3 sm:px-6 py-5 sm:py-7">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>

      {/* Footer */}
      <footer className="px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400 no-print">
        SafeGate PTW • Portal Tata Kelola Izin Kerja Berisiko &amp; Kepatuhan K3 • AXIS 2026
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm glass-elevated rounded-2xl px-4 py-3 flex items-center gap-3 no-print"
        >
          {toast.type === 'info' ? (
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.5} />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.5} />
          )}
          <p className="text-xs sm:text-sm font-medium flex-1">{toast.message}</p>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Tutup notifikasi"
            className="p-1 rounded-lg hover:bg-slate-500/10 focus-ring"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  )
}
