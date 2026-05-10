import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { Eye, EyeOff, Sparkles, ArrowRight, Loader } from 'lucide-react'
import { authApi } from '../api'
import { useAuthStore } from '../store/authStore'

export default function AuthPage() {
  const [params] = useSearchParams()
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', vendor_name: '', language: 'English' })
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      let res
      if (mode === 'register') {
        res = await authApi.register({ email: form.email, password: form.password, vendor_name: form.vendor_name, language: form.language })
      } else {
        res = await authApi.login(form.email, form.password)
      }
      const { access_token, vendor_name, vendor_id, onboarding_complete } = res.data
      login(access_token, { vendor_name, vendor_id, onboarding_complete })
      toast.success(`Welcome, ${vendor_name}! 🌸`)
      navigate(onboarding_complete ? '/dashboard' : '/onboarding')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-10 relative">
      <div className="absolute inset-0 bg-hero-radial opacity-50" />

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-terracotta-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Sparkles size={17} className="text-color-heading" />
            </div>
            <span className="font-display font-bold text-2xl text-color-heading">
              Kalasetu<span className="text-terracotta-500">AI</span>
            </span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-color-heading mb-2">
            {mode === 'login' ? 'Welcome back' : 'Start your journey'}
          </h1>
          <p className="text-color-muted text-sm">
            {mode === 'login' ? 'Sign in to your artisan account' : 'Create your free artisan account'}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex glass-card p-1 mb-8 rounded-xl">
          {['login', 'register'].map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                mode === m
                  ? 'bg-terracotta-500 text-color-heading shadow-md'
                  : 'text-color-muted hover:text-color-heading'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="glass-card p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <label className="block text-color-body text-sm mb-2 font-medium">Artisan Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Your name or SHG name"
                    value={form.vendor_name}
                    onChange={e => update('vendor_name', e.target.value)}
                    className="input-field"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-color-body text-sm mb-2 font-medium">Email Address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-color-body text-sm mb-2 font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  className="input-field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-color-faint hover:text-color-body transition-colors"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="lang"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <label className="block text-color-body text-sm mb-2 font-medium">Preferred Language</label>
                  <select
                    value={form.language}
                    onChange={e => update('language', e.target.value)}
                    className="input-field"
                  >
                    <option value="English">English</option>
                    <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                  </select>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5"
            >
              {loading ? (
                <><div className="spinner w-5 h-5" /> Processing...</>
              ) : (
                <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-center text-color-faint text-xs mt-6">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-terracotta-500 hover:text-terracotta-400 transition-colors font-medium"
            >
              {mode === 'login' ? 'Register free' : 'Sign in'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
