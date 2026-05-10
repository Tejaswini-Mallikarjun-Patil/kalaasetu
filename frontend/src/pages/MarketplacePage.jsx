import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter, Leaf, Star, SlidersHorizontal } from 'lucide-react'
import { marketplaceApi } from '../api'

const CATEGORIES = ['All', 'Bags', 'Jewelry', 'Pottery', 'Crochet', 'Textiles', 'Wooden Crafts', 'Home Decor', 'Bamboo Crafts', 'Paintings', 'Artisan Toys']

function DemandBadge({ level }) {
  const map = { High: 'demand-badge-high', Medium: 'demand-badge-medium', Low: 'demand-badge-low' }
  return level ? <span className={map[level] || 'demand-badge-medium'}>{level}</span> : null
}

function ProductCard({ product }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      className="glass-card rounded-2xl overflow-hidden card-hover"
    >
      <div className="relative h-48 bg-white/5 flex items-center justify-center">
        {product.image_url ? (
          <img src={product.image_url} alt={product.product_name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-5xl opacity-30">
            {product.category === 'Bags' ? '👜' : product.category === 'Jewelry' ? '💎' :
             product.category === 'Pottery' ? '🏺' : product.category === 'Paintings' ? '🎨' : '🛍️'}
          </div>
        )}
        {product.eco_friendly && (
          <div className="absolute top-3 left-3 eco-badge">
            <Leaf size={10} /> Eco
          </div>
        )}
        {product.demand_level && (
          <div className="absolute top-3 right-3">
            <DemandBadge level={product.demand_level} />
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-color-heading font-semibold truncate mb-1">{product.product_name}</p>
        <p className="text-color-faint text-xs mb-2">{product.category} · {product.material}</p>
        <div className="flex items-center justify-between">
          <span className="text-terracotta-500 font-bold">₹{product.price_inr?.toLocaleString() || '—'}</span>
          {product.rating > 0 && (
            <span className="flex items-center gap-1 text-xs text-color-faint">
              <Star size={11} className="text-terracotta-500 fill-terracotta-500" />
              {product.rating}
            </span>
          )}
        </div>
        <p className="text-color-faint text-xs mt-1">by {product.vendor_name}</p>
      </div>
    </motion.div>
  )
}

export default function MarketplacePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [ecoOnly, setEcoOnly] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    loadProducts()
  }, [activeCategory, ecoOnly, page])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const params = { page, limit: 20 }
      if (activeCategory !== 'All') params.category = activeCategory
      if (ecoOnly) params.eco_friendly = true
      const res = await marketplaceApi.getProducts(params)
      setProducts(res.data.products || [])
    } catch {
      // Use placeholder data if API unavailable
      setProducts(generatePlaceholders())
    } finally {
      setLoading(false)
    }
  }

  const generatePlaceholders = () =>
    Array.from({ length: 12 }, (_, i) => ({
      product_id: `demo-${i}`,
      product_name: ['Handwoven Jute Tote', 'Terracotta Earrings', 'Clay Vase', 'Crochet Table Runner',
                     'Silk Dupatta', 'Carved Wooden Bowl', 'Bamboo Basket', 'Madhubani Painting',
                     'Jute Shoulder Bag', 'Metal Jewelry Set', 'Hand-thrown Planter', 'Wool Wall Hanging'][i],
      category: CATEGORIES[1 + (i % 10)],
      material: ['Jute', 'Terracotta', 'Clay', 'Cotton', 'Silk', 'Wood', 'Bamboo', 'Cotton', 'Jute', 'Metal', 'Clay', 'Wool'][i],
      eco_friendly: i % 2 === 0,
      price_inr: [550, 320, 780, 420, 1800, 950, 380, 2200, 490, 650, 680, 720][i],
      demand_level: ['High', 'Medium', 'High', 'Low', 'High', 'Medium', 'Low', 'High', 'Medium', 'High', 'Medium', 'Low'][i],
      rating: [4.8, 4.5, 4.9, 4.2, 4.7, 4.6, 4.1, 4.9, 4.4, 4.7, 4.3, 4.5][i],
      vendor_name: ['Savitri Devi', 'Meera Kumari', 'Lakshmi SHG', 'Radha Devi', 'Geeta Ben',
                    'Sunita Sharma', 'Rekha Nair', 'Parvati Yadav', 'Kamala Menon', 'Saraswati', 'Manjula', 'Shanta'][i],
    }))

  const filtered = products.filter(p =>
    !search || p.product_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase()) ||
    p.vendor_name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-label mb-3">
            Artisan Marketplace
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="section-title mb-4"
          >
            Discover <span className="gradient-text">handmade treasures</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-color-muted max-w-xl mx-auto"
          >
            Authentic handcrafted products by Indian women artisans and SHGs
          </motion.p>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-color-faint" />
            <input
              type="text"
              placeholder="Search products, artisans, materials…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <button
            onClick={() => setEcoOnly(!ecoOnly)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
              ecoOnly
                ? 'bg-sage-500/20 border-sage-500/40 text-sage-400'
                : 'border-warm text-color-muted hover:border-warm'
            }`}
          >
            <Leaf size={15} /> Eco-Friendly Only
          </button>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin mb-8">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setPage(1) }}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                activeCategory === cat
                  ? 'bg-terracotta-500 border-terracotta-500 text-color-heading shadow-lg shadow-amber-500/20'
                  : 'border-warm text-color-muted hover:border-terracotta-500/40 hover:text-color-heading'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden">
                <div className="h-48 skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-4 skeleton rounded w-3/4" />
                  <div className="h-3 skeleton rounded w-1/2" />
                  <div className="h-4 skeleton rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="text-color-faint text-sm mb-5">{filtered.length} products found</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {filtered.map((product, i) => (
                <motion.div
                  key={product.product_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20">
                <p className="text-4xl mb-4">🔍</p>
                <p className="text-color-muted">No products found. Try adjusting filters.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
