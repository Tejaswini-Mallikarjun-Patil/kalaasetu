import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { Menu, X, ShoppingBag, LayoutDashboard, LogOut, User } from 'lucide-react'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { isAuthenticated, vendor, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const navLinks = [
    { label: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
    ...(isAuthenticated
      ? [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }]
      : []),
  ]

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled ? 'rgba(253,250,245,0.97)' : 'rgba(253,250,245,0.97)',
        borderBottom: `1px solid var(--color-border)`,
        boxShadow: scrolled ? '0 1px 16px rgba(44,51,64,0.07)' : 'none',
      }}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo — circle icon + wordmark */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className="w-8 h-8 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: 'var(--color-text)' }}
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: 'var(--color-accent)' }}
            />
          </div>
          <span
            className="font-display font-semibold text-lg tracking-wide"
            style={{ color: 'var(--color-text)' }}
          >
            Kalasetu<span style={{ color: 'var(--color-accent)' }}>AI</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              to={href}
              className="text-sm font-medium transition-colors duration-200"
              style={{
                color: location.pathname === href
                  ? 'var(--color-accent)'
                  : 'var(--color-text-body)',
              }}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
                style={{
                  background: 'var(--color-accent-soft)',
                  color: 'var(--color-text)',
                  letterSpacing: '0.04em',
                }}
              >
                <User size={13} style={{ color: 'var(--color-accent)' }} />
                <span className="uppercase tracking-widest text-xs">
                  {vendor?.vendor_name?.split(' ')[0] || 'Artisan'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm transition-colors duration-200"
                style={{ color: 'var(--color-text-muted)' }}
                onMouseEnter={e => e.target.style.color = '#b91c1c'}
                onMouseLeave={e => e.target.style.color = 'var(--color-text-muted)'}
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/auth"
                className="text-sm font-medium transition-colors duration-200"
                style={{ color: 'var(--color-text-body)' }}
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=register"
                className="btn-primary text-sm py-2 px-5"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg transition-colors"
          style={{ color: 'var(--color-text)' }}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            style={{
              background: 'rgba(253,250,245,0.98)',
              borderTop: `1px solid var(--color-border)`,
            }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-6 py-4 flex flex-col gap-3">
              {navLinks.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  className="flex items-center gap-2 text-sm font-medium py-1"
                  style={{
                    color: location.pathname === href
                      ? 'var(--color-accent)'
                      : 'var(--color-text-body)',
                  }}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              ))}
              <div
                className="border-t pt-3 mt-1 flex flex-col gap-2"
                style={{ borderColor: 'var(--color-border)' }}
              >
                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="text-sm text-left py-1"
                    style={{ color: '#b91c1c' }}
                  >
                    <LogOut size={14} className="inline mr-2" />Sign Out
                  </button>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      onClick={() => setMenuOpen(false)}
                      className="btn-secondary text-sm text-center py-2.5"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/auth?mode=register"
                      onClick={() => setMenuOpen(false)}
                      className="btn-primary text-sm text-center py-2.5"
                    >
                      Get Started Free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
