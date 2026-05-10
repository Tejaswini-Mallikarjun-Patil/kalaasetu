import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { Sparkles, Copy, Check, Loader, Camera, MessageCircle, ShoppingBag, Globe } from 'lucide-react'
import { listingApi } from '../api'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} className="p-1.5 rounded-lg hover:bg-soft transition-colors text-color-faint hover:text-color-body">
      {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
    </button>
  )
}

function ListingCard({ title, content, icon: Icon, platform, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5 rounded-2xl"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
            <Icon size={16} />
          </div>
          <span className="font-semibold text-color-heading text-sm">{platform}</span>
        </div>
        <CopyButton text={content} />
      </div>
      <h4 className="text-terracotta-500 text-xs font-semibold uppercase tracking-wide mb-2">{title}</h4>
      <p className="text-color-body text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
    </motion.div>
  )
}

export default function ListingGeneratorPage() {
  const [form, setForm] = useState({
    product_name: '', description: '', category: '', material: '',
    eco_friendly: false, price_inr: '', language: 'English',
  })
  const [listings, setListings] = useState(null)
  const [loading, setLoading] = useState(false)

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const generate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await listingApi.generate({
        ...form,
        price_inr: parseFloat(form.price_inr) || 0,
      })
      setListings(res.data)
      toast.success('Listings generated! ✨')
    } catch {
      toast.error('Failed to generate listings. Check API connection.')
    } finally {
      setLoading(false)
    }
  }

  const CATEGORIES = ['Bags', 'Jewelry', 'Pottery', 'Crochet', 'Textiles', 'Wooden Crafts', 'Home Decor', 'Bamboo Crafts', 'Paintings', 'Artisan Toys']
  const MATERIALS = ['Jute', 'Cotton', 'Clay', 'Bamboo', 'Wood', 'Silk', 'Terracotta', 'Metal', 'Wool', 'Linen']

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 mb-5">
            <Sparkles size={14} className="text-terracotta-500" />
            <span className="text-terracotta-500 text-xs font-semibold uppercase tracking-widest">AI Listing Generator</span>
          </div>
          <h1 className="font-display text-4xl font-bold text-color-heading mb-3">
            Generate <span className="gradient-text">marketplace-ready</span> listings
          </h1>
          <p className="text-color-muted">
            Powered by Groq AI · Etsy, Instagram, WhatsApp & Kannada
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="font-semibold text-color-heading mb-5">Product Details</h2>
            <form onSubmit={generate} className="space-y-4">
              <div>
                <label className="block text-color-muted text-xs mb-1.5 uppercase tracking-wide">Product Name</label>
                <input type="text" required placeholder="e.g. Handwoven Jute Tote Bag"
                  value={form.product_name} onChange={e => update('product_name', e.target.value)}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-color-muted text-xs mb-1.5 uppercase tracking-wide">Description</label>
                <textarea rows={3} placeholder="Describe your product…"
                  value={form.description} onChange={e => update('description', e.target.value)}
                  className="input-field resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-color-muted text-xs mb-1.5 uppercase tracking-wide">Category</label>
                  <select value={form.category} onChange={e => update('category', e.target.value)} className="input-field">
                    <option value="">Select…</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-color-muted text-xs mb-1.5 uppercase tracking-wide">Material</label>
                  <select value={form.material} onChange={e => update('material', e.target.value)} className="input-field">
                    <option value="">Select…</option>
                    {MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-color-muted text-xs mb-1.5 uppercase tracking-wide">Price (₹)</label>
                  <input type="number" placeholder="850"
                    value={form.price_inr} onChange={e => update('price_inr', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-color-muted text-xs mb-1.5 uppercase tracking-wide">Language</label>
                  <select value={form.language} onChange={e => update('language', e.target.value)} className="input-field">
                    <option value="English">English</option>
                    <option value="Kannada">ಕನ್ನಡ</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2 py-2">
                <input type="checkbox" id="eco" checked={form.eco_friendly}
                  onChange={e => update('eco_friendly', e.target.checked)}
                  className="w-4 h-4 accent-amber-500" />
                <label htmlFor="eco" className="text-color-body text-sm cursor-pointer">
                  Eco-friendly product
                </label>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
                {loading ? <><div className="spinner w-4 h-4" /> Generating…</>
                         : <><Sparkles size={16} /> Generate Listings</>}
              </button>
            </form>
          </div>

          {/* Listings Output */}
          <div className="space-y-4">
            {listings ? (
              <>
                <ListingCard
                  platform="Etsy Title" title="SEO-Optimized Title"
                  content={listings.etsy_title}
                  icon={ShoppingBag} color="bg-orange-500/20 text-orange-400"
                />
                <ListingCard
                  platform="Etsy Description" title="Full Product Description"
                  content={listings.etsy_description}
                  icon={Globe} color="bg-terracotta-soft text-terracotta-500"
                />
                <ListingCard
                  platform="Instagram Caption" title="Social Media Caption"
                  content={listings.instagram_caption}
                  icon={Camera} color="bg-pink-500/20 text-pink-400"
                />
                <ListingCard
                  platform="WhatsApp Message" title="Promotional Message"
                  content={listings.whatsapp_message}
                  icon={MessageCircle} color="bg-emerald-500/20 text-emerald-400"
                />
                {listings.kannada_caption && (
                  <ListingCard
                    platform="ಕನ್ನಡ Caption" title="Kannada Social Caption"
                    content={listings.kannada_caption}
                    icon={Globe} color="bg-sage-500/20 text-sage-400"
                  />
                )}
              </>
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center">
                <Sparkles size={40} className="text-terracotta-500/30 mb-4" />
                <p className="text-color-faint text-sm">
                  Fill in your product details and generate AI-powered listings
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
