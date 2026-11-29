import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <p className="text-6xl font-extrabold text-teal-700 mb-3">404</p>
      <h1 className="text-xl font-bold text-slate-800 mb-2">Page Not Found</h1>
      <p className="text-sm text-slate-500 mb-6">The page you requested does not exist.</p>
      <Link to="/" className="inline-flex items-center gap-2 bg-teal-700 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-teal-800 transition text-sm">
        <Home className="w-4 h-4" /> Back to Home
      </Link>
    </div>
  )
}
