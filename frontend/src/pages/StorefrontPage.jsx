import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Leaf, Package, MapPin, Award, ExternalLink } from 'lucide-react'
import { marketplaceApi } from '../api'

export default function StorefrontPage() {
  const { vendorId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    marketplaceApi.getVendorStorefront(vendorId)
      .then(res => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [vendorId])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="spinner w-12 h-12" />
    </div>
  )

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="text-center">
        <p className="text-5xl mb-4">🔍</p>
        <p className="text-color-muted">Vendor not found</p>
      </div>
    </div>
  )

  const { vendor, products } = data

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Vendor Hero */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 rounded-2xl mb-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-hero-radial opacity-30" />
          <div className="relative z-10 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            <div className="w-20 h-20 rounded-2xl bg-terracotta-soft flex items-center justify-center text-4xl flex-shrink-0">
              {vendor.vendor_name?.[0] || '🌸'}
            </div>
            <div className="flex-1">
              <h1 className="font-display text-3xl font-bold text-color-heading mb-1">{vendor.vendor_name}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-color-muted mb-3">
                {vendor.city && (
                  <span className="flex items-center gap-1"><MapPin size={13} /> {vendor.city}, {vendor.state}</span>
                )}
                {vendor.artisan_category && (
                  <span className="flex items-center gap-1"><Award size={13} /> {vendor.artisan_category}</span>
                )}
                {vendor.years_experience && (
                  <span>{vendor.years_experience} years experience</span>
                )}
              </div>
              {vendor.bio && (
                <p className="text-color-muted text-sm leading-relaxed max-w-lg">{vendor.bio}</p>
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 justify-end mb-1">
                <Star size={16} className="text-terracotta-500 fill-terracotta-500" />
                <span className="text-terracotta-500 font-bold">{vendor.average_rating}</span>
              </div>
              <p className="text-color-faint text-xs">{vendor.products_sold} sold</p>
              {vendor.eco_specialization && (
                <div className="eco-badge mt-2 justify-end"><Leaf size={10} /> Eco Artisan</div>
              )}
            </div>
          </div>

          {/* Platforms */}
          {vendor.preferred_platforms?.length > 0 && (
            <div className="relative z-10 flex gap-2 mt-5 pt-5 border-t border-warm">
              <span className="text-color-faint text-xs">Sells on:</span>
              {vendor.preferred_platforms.map(p => (
                <span key={p} className="glass-card text-xs px-2 py-1 text-color-muted flex items-center gap-1">
                  <ExternalLink size={10} /> {p}
                </span>
              ))}
            </div>
          )}
        </motion.div>

        {/* Products Grid */}
        <div>
          <h2 className="font-display text-2xl font-bold text-color-heading mb-6">
            Products <span className="text-color-faint font-normal text-lg">({products.length})</span>
          </h2>
          {products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {products.map((p, i) => (
                <motion.div
                  key={p.product_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card rounded-xl overflow-hidden card-hover"
                >
                  <div className="h-36 bg-white/5 flex items-center justify-center relative">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.product_name} className="w-full h-full object-cover" />
                    ) : (
                      <Package size={28} className="text-color-faint" />
                    )}
                    {p.eco_friendly && (
                      <div className="absolute top-2 left-2 eco-badge"><Leaf size={9} /></div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-color-heading text-sm font-medium truncate">{p.product_name}</p>
                    <p className="text-terracotta-500 text-sm font-bold mt-1">₹{p.price_inr?.toLocaleString()}</p>
                    {p.rating > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <Star size={10} className="text-terracotta-500 fill-terracotta-500" />
                        <span className="text-color-faint text-xs">{p.rating}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 glass-card rounded-2xl">
              <Package size={40} className="text-color-faint mx-auto mb-3" />
              <p className="text-color-faint">No products listed yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
