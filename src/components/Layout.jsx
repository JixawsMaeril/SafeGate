import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  CheckCircle2,
  HelpCircle,
  Info,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react'
import { useApp } from '../context/appContextObject'
import { ROLES } from '../data/seedData'
import { countPendingTasksForRole } from '../utils/permitUtils'
import GuideModal from './GuideModal'

export default function Layout({ children }) {
  const {
    permits,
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
      {/* Sculpted Ambient Waves & Glass Spheres so backdrop-filter refraction is clearly visible */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden -z-10 no-print"
        aria-hidden="true"
      >
        {/* Crisp-edged floating orb top-left */}
        <div
          className="absolute -top-20 -left-16 w-[340px] h-[340px] rounded-full blur-md"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle at 35% 35%, rgba(96, 165, 250, 0.55), rgba(30, 64, 175, 0.25) 60%, transparent 74%)'
                : 'radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.95), rgba(147, 197, 253, 0.65) 58%, transparent 74%)',
          }}
        />
        {/* Secondary sphere mid-right */}
        <div
          className="absolute top-[22%] -right-20 w-[440px] h-[440px] rounded-full blur-xl"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle at 40% 40%, rgba(56, 189, 248, 0.38), rgba(37, 99, 235, 0.16) 55%, transparent 72%)'
                : 'radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.9), rgba(96, 165, 250, 0.45) 56%, transparent 74%)',
          }}
        />
        {/* Deep contrasting accent orb lower-left */}
        <div
          className="absolute -bottom-24 left-[18%] w-[460px] h-[460px] rounded-full blur-xl"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle, rgba(99, 102, 241, 0.34), rgba(15, 23, 42, 0.05) 62%, transparent 75%)'
                : 'radial-gradient(circle, rgba(59, 130, 246, 0.36), rgba(191, 219, 254, 0.45) 55%, transparent 75%)',
          }}
        />
        {/* Sculpted organic wave ribbons passing directly behind cards */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="glass-wave-a" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop
                offset="0%"
                stopColor={theme === 'dark' ? '#3b82f6' : '#4f7fc0'}
                stopOpacity={theme === 'dark' ? '0.42' : '0.32'}
              />
              <stop
                offset="100%"
                stopColor={theme === 'dark' ? '#0ea5e9' : '#ffffff'}
                stopOpacity={theme === 'dark' ? '0.16' : '0.72'}
              />
            </linearGradient>
            <linearGradient id="glass-wave-b" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor={theme === 'dark' ? '#6366f1' : '#ffffff'}
                stopOpacity={theme === 'dark' ? '0.32' : '0.78'}
              />
              <stop
                offset="100%"
                stopColor={theme === 'dark' ? '#0284c7' : '#6495d1'}
                stopOpacity={theme === 'dark' ? '0.12' : '0.28'}
              />
            </linearGradient>
          </defs>
          <path
            d="M-80,220 C260,80 540,380 920,190 C1180,60 1340,160 1520,90 L1520,440 C1230,560 920,310 590,470 C290,615 90,480 -80,600 Z"
            fill="url(#glass-wave-a)"
            style={{ filter: 'blur(12px)' }}
          />
          <path
            d="M-60,590 C280,460 620,760 980,560 C1220,425 1380,510 1520,450 L1520,920 L-60,920 Z"
            fill="url(#glass-wave-b)"
            style={{ filter: 'blur(14px)' }}
          />
        </svg>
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
        <div className="max-w-7xl mx-auto glass-elevated rounded-2xl px-4 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl focus-ring pr-2"
            >
              <img
                src={theme === 'dark' ? '/dark.png' : '/default.png'}
                alt="Logo SafeGate PTW"
                className="w-10 h-10 object-contain scale-115 shrink-0"
              />
              <span className="font-semibold text-base tracking-tight">
                SafeGate PTW
              </span>
            </Link>

            {/* Mobile Utility Buttons */}
            <div className="flex lg:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
                }
                className="btn-glass p-2 min-h-[36px] rounded-xl focus-ring"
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
                className="btn-glass p-2 min-h-[36px] rounded-xl focus-ring"
              >
                <HelpCircle className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Role Switcher + Actions */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              <select
                id="role-switcher"
                aria-label="Pilih peran aktif"
                value={activeRoleId}
                onChange={(e) => switchRole(e.target.value)}
                className="glass-subtle rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium focus-ring cursor-pointer min-h-[38px] flex-1 sm:flex-initial"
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
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-600/18 text-blue-700 dark:text-blue-300 border border-blue-500/35 whitespace-nowrap"
                  title="Berkas yang membutuhkan tindakan peran aktif"
                >
                  {pendingCount} Perlu Aksi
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
                title="Reset data demo"
                aria-label="Reset data demo"
                className="btn-glass px-3 text-xs focus-ring"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span className="hidden xl:inline">Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="hidden lg:inline-flex btn-glass px-3 text-xs focus-ring"
              >
                <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Panduan</span>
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
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 px-3 sm:px-6 py-4 sm:py-5">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>

      {/* Footer */}
      <footer className="px-4 py-4 text-center text-xs text-slate-500 dark:text-slate-400 no-print">
        SafeGate PTW • AXIS 2026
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
