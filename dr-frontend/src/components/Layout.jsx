import { Outlet, NavLink, Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X, Eye, ExternalLink } from 'lucide-react'
import { useBackendHealth } from '../hooks/useBackendHealth.js'
import { API_BASE_URL } from '../config.js'

const NAV_LINKS = [
  { to: '/',             label: 'Home' },
  { to: '/detection',    label: 'Detection' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/model',        label: 'Model Info' },
  { to: '/about',        label: 'About' },
]

function StatusBadge({ status }) {
  const map = {
    loading:       { dot: 'bg-amber-400 animate-pulse', text: 'text-amber-700', bg: 'bg-amber-50 border-amber-200',  label: 'Connecting…' },
    model_loading: { dot: 'bg-amber-400 animate-pulse', text: 'text-amber-700', bg: 'bg-amber-50 border-amber-200',  label: 'Model loading…' },
    healthy:       { dot: 'bg-emerald-500',              text: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', label: 'API Ready' },
    error:         { dot: 'bg-red-500',                  text: 'text-red-700',    bg: 'bg-red-50 border-red-200',    label: 'API Offline' },
  }
  const s = map[status] || map.loading
  return (
    <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${s.dot}`} />
      {s.label}
    </span>
  )
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { status } = useBackendHealth()
  const location   = useLocation()

  // Close mobile menu on route change
  if (mobileOpen && location) {
    // handled below
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 font-bold text-slate-900 hover:text-teal-700 transition-colors">
              <Eye className="w-6 h-6 text-teal-700" strokeWidth={2.2} />
              <span className="text-base">DR Screening AI</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(l => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-teal-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`
                  }
                  onClick={() => setMobileOpen(false)}
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <StatusBadge status={status} />
              <Link
                to="/detection"
                className="hidden sm:inline-flex items-center gap-1.5 bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-teal-800 active:scale-95 transition-all"
              >
                Start Analysis
              </Link>
              {/* Hamburger */}
              <button
                className="md:hidden p-2 rounded-md text-slate-500 hover:bg-slate-100 transition"
                onClick={() => setMobileOpen(o => !o)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-1 animate-fade-in">
            {NAV_LINKS.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
                onClick={() => setMobileOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/detection"
              className="mt-1 block text-center bg-teal-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-teal-800 transition"
              onClick={() => setMobileOpen(false)}
            >
              Start Analysis
            </Link>
          </div>
        )}
      </header>

      {/* ── MAIN ── */}
      <main className="flex-1">
        {!API_BASE_URL && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-center text-sm text-red-700">
            ⚠ <strong>VITE_API_URL</strong> is not set — predictions will not work.
            Set it in your Netlify environment variables and redeploy.
          </div>
        )}
        <Outlet />
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            <div>
              <div className="flex items-center gap-2 font-bold text-slate-900 mb-2">
                <Eye className="w-5 h-5 text-teal-700" />
                DR Screening AI
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Educational AI tool for diabetic retinopathy grading.
                Not for clinical use.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">Navigation</p>
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map(l => (
                  <Link key={l.to} to={l.to} className="text-xs text-slate-500 hover:text-teal-700 transition-colors">{l.label}</Link>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wide">Model</p>
              <a
                href="https://huggingface.co/Aldahmashi/DR-EfficientNetB0"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-teal-700 hover:underline"
              >
                Aldahmashi/DR-EfficientNetB0 <ExternalLink className="w-3 h-3" />
              </a>
              <p className="text-xs text-slate-500 mt-1">Dataset: APTOS 2019 · License: MIT</p>
              <Link to="/disclaimer" className="text-xs text-slate-500 hover:text-red-600 transition-colors mt-1 block">Medical Disclaimer</Link>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} DR Screening AI — Educational &amp; Research Use Only.
            <strong className="text-red-500 ml-1">Not for clinical diagnosis.</strong>
          </div>
        </div>
      </footer>
    </div>
  )
}
