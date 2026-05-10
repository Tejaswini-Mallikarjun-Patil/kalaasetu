import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import {
  Sparkles, TrendingUp, Package, Star, Leaf, BarChart2,
  ArrowRight, ExternalLink, Zap, AlertCircle
} from 'lucide-react'
import { vendorApi, mlApi } from '../api'
import { useAuthStore } from '../store/authStore'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import BusinessAdvisor from '../components/BusinessAdvisor'

function StatCard({ icon: Icon, label, value, accent = false, sub }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="glass-card p-5 card-hover"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent ? 'bg-terracotta-soft' : 'bg-white/5'}`}>
          <Icon size={18} className={accent ? 'text-terracotta-500' : 'text-color-muted'} />
        </div>
      </div>
      <p className="text-2xl font-bold font-display text-color-heading mb-1">{value}</p>
      <p className="text-color-muted text-sm">{label}</p>
      {sub && <p className="text-xs text-terracotta-500/70 mt-1">{sub}</p>}
    </motion.div>
  )
}

function SHAPCard({ shap }) {
  if (!shap) return null
  const entries = Object.entries(shap).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 5)
  const max = Math.max(...entries.map(([, v]) => Math.abs(v)))
  return (
    <div className="glass-card p-6 rounded-2xl">
      <div className="flex items-center gap-2 mb-5">
        <Zap size={16} className="text-terracotta-500" />
        <h3 className="font-semibold text-color-heading">AI Explainability (SHAP)</h3>
      </div>
      <p className="text-color-faint text-xs mb-5">Top factors influencing your product value</p>
      <div className="space-y-4">
        {entries.map(([feature, value]) => (
          <div key={feature}>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-color-body">{feature}</span>
              <span className={value > 0 ? 'text-emerald-400' : 'text-red-400'}>
                {value > 0 ? '+' : ''}{value.toFixed(1)}
              </span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${value > 0 ? 'bg-terracotta-500' : 'bg-red-500/60'}`}
                initial={{ width: 0 }}
                animate={{ width: `${(Math.abs(value) / max) * 100}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DemandBadge({ level }) {
  const map = { High: 'demand-badge-high', Medium: 'demand-badge-medium', Low: 'demand-badge-low' }
  return <span className={map[level] || 'demand-badge-medium'}>{level}</span>
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [products, setProducts] = useState([])
  const [mlData, setMlData] = useState(null)
  const [loading, setLoading] = useState(true)
  const { vendor } = useAuthStore()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [dashRes, prodRes] = await Promise.all([
        vendorApi.getDashboard(),
        vendorApi.getMyProducts(),
      ])
      setDashboard(dashRes.data)
      setProducts(prodRes.data.products || [])
      // Run ML on first product if available
      if (prodRes.data.products?.length > 0) {
        const p = prodRes.data.products[0]
        const mlRes = await mlApi.predict({
          category: p.category,
          material: p.material,
          eco_friendly: p.eco_friendly,
          handmade: true,
          description: '',
        })
        setMlData(mlRes.data)
      }
    } catch (err) {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="text-center">
          <div className="spinner w-12 h-12 mx-auto mb-4" />
          <p className="text-color-muted">Loading your dashboard…</p>
        </div>
      </div>
    )
  }

  const demandChart = dashboard?.demand_distribution
    ? Object.entries(dashboard.demand_distribution).map(([name, value]) => ({ name, value }))
    : []

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Welcome header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="section-label mb-1">Vendor Dashboard</p>
              <h1 className="font-display text-3xl font-bold text-color-heading">
                Namaste, {vendor?.vendor_name?.split(' ')[0] || 'Artisan'} 🌸
              </h1>
            </div>
            <div className="flex gap-3">
              <Link to="/onboarding" className="btn-secondary text-sm flex items-center gap-1.5">
                <Package size={15} /> Add Product
              </Link>
              <Link to="/listing-generator" className="btn-primary text-sm flex items-center gap-1.5">
                <Sparkles size={15} /> Generate Listings
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Onboarding reminder */}
        {!vendor?.onboarding_complete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card-warm p-4 rounded-xl flex items-center gap-3"
          >
            <AlertCircle size={18} className="text-terracotta-500 flex-shrink-0" />
            <p className="text-color-body text-sm flex-1">
              Complete AI onboarding to unlock full marketplace intelligence.
            </p>
            <Link to="/onboarding" className="btn-primary text-xs py-2 px-4 flex items-center gap-1">
              Continue <ArrowRight size={13} />
            </Link>
          </motion.div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Package} label="Total Products" value={dashboard?.total_products || 0} accent />
          <StatCard icon={Star} label="Avg Rating" value={`${dashboard?.average_rating || 0}/5`} />
          <StatCard icon={Leaf} label="Eco Score" value={`${dashboard?.avg_eco_score || 0}%`} sub="Sustainability index" />
          <StatCard icon={TrendingUp} label="Catalog Value" value={`₹${(dashboard?.total_catalog_value || 0).toLocaleString()}`} accent />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* ML Insights Panel */}
          {mlData && (
            <div className="lg:col-span-2 space-y-5">
              <div className="glass-card-warm p-6 rounded-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <Zap size={16} className="text-terracotta-500" />
                  <h3 className="font-semibold text-color-heading">AI Market Intelligence</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div className="bg-white/3 rounded-xl p-4">
                    <p className="text-color-faint text-xs mb-1">Fair Price Range</p>
                    <p className="text-terracotta-500 font-bold text-lg">₹{mlData.price_min.toLocaleString()} – ₹{mlData.price_max.toLocaleString()}</p>
                  </div>
                  <div className="bg-white/3 rounded-xl p-4">
                    <p className="text-color-faint text-xs mb-1">Demand Level</p>
                    <DemandBadge level={mlData.demand_level} />
                  </div>
                  <div className="bg-white/3 rounded-xl p-4">
                    <p className="text-color-faint text-xs mb-1">Eco Score</p>
                    <p className="text-sage-400 font-bold text-lg">{mlData.eco_score}/100</p>
                  </div>
                  <div className="bg-white/3 rounded-xl p-4">
                    <p className="text-color-faint text-xs mb-1">Undervaluation</p>
                    <p className="text-terracotta-400 font-bold text-lg">{mlData.undervaluation_score}%</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {mlData.insights?.map((insight, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-color-muted">
                      <span className="text-terracotta-500 mt-0.5">💡</span>
                      <span>{insight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Platform fit */}
              <div className="glass-card p-5 rounded-2xl">
                <h3 className="font-semibold text-color-heading mb-3">Best Platforms for You</h3>
                <div className="flex flex-wrap gap-2">
                  {mlData.platform_fit?.map(p => (
                    <span key={p} className="glass-card px-3 py-1.5 text-sm text-color-body flex items-center gap-1.5">
                      <ExternalLink size={12} className="text-terracotta-500" /> {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Demand chart */}
              {demandChart.length > 0 && (
                <div className="glass-card p-5 rounded-2xl">
                  <h3 className="font-semibold text-color-heading mb-4">Demand Distribution</h3>
                  <ResponsiveContainer width="100%" height={150}>
                    <BarChart data={demandChart}>
                      <XAxis dataKey="name" tick={{ fill: '#EFE0BF', fontSize: 12 }} />
                      <YAxis tick={{ fill: '#EFE0BF', fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ background: '#1A1410', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8 }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {demandChart.map((_, i) => (
                          <Cell key={i} fill={i === 2 ? '#F59E0B' : i === 1 ? '#6B8C6E' : '#C4614A'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* SHAP + Recent Products */}
          <div className="space-y-5">
            <SHAPCard shap={mlData?.shap_values} />

            <div className="glass-card p-5 rounded-2xl">
              <h3 className="font-semibold text-color-heading mb-4">Recent Products</h3>
              <div className="space-y-3">
                {dashboard?.recent_products?.length ? dashboard.recent_products.map(p => (
                  <div key={p.product_id} className="flex items-center gap-3 py-2 border-b border-warm last:border-0">
                    <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                      <Package size={14} className="text-color-faint" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-color-heading text-sm font-medium truncate">{p.product_name || p.category}</p>
                      <p className="text-color-faint text-xs">₹{p.price_inr || '—'}</p>
                    </div>
                    {p.demand_level && <DemandBadge level={p.demand_level} />}
                  </div>
                )) : (
                  <p className="text-color-faint text-sm text-center py-4">No products yet</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── AI Business Advisor ───────────────────────────────────── */}
        {mlData && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="h-px flex-1" style={{ background: 'var(--color-border)' }} />
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-widest"
                style={{ borderColor: 'var(--color-accent)', color: 'var(--color-accent)', background: 'rgba(193,80,46,0.06)' }}>
                <Sparkles size={12} /> AI Business Advisor — Kala Didi
              </div>
              <div className="h-px flex-1" style={{ background: 'var(--color-border)' }} />
            </div>
            <BusinessAdvisor mlData={mlData} product={products[0]} />
          </motion.div>
        )}

      </div>
    </div>
  )
}
