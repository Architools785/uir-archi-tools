import { useState, useRef } from 'react'
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform, useMotionTemplate, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import ShippingBanner from './ShippingBanner'
import OutOfStockBadge from './OutOfStockBadge'
import { ORDERS_PAUSED } from '../config/orders'

// ─── Gestion du stock ───
// Seul endroit à modifier : ajoute le slug d'un produit ici pour le mettre en
// rupture, retire-le pour le remettre en stock. Tout le reste (badge, bouton
// désactivé, fiche produit, blocage du panier) s'adapte automatiquement.
export const OUT_OF_STOCK_SLUGS = [
  'trace-meuble-1-50',
  'carton-plume-3mm',
  'crayon-brosse',
  'papier-transparent-a3',
]

const CATALOG = [
  { slug: 'recharge-porte-mine-7mm', name: 'Recharge porte-mine 7mm', price: 10, tag: 'Mine renforcée',       gradient: 'linear-gradient(135deg,#1F2937,#4B5563)', image: '/images/recharge-porte-mine-7mm.png', imageFit: 'cover' },
  { slug: 'recharge-porte-mine-5mm', name: 'Recharge porte-mine 5mm', price: 10, tag: 'Mine fine précise',     gradient: 'linear-gradient(135deg,#111827,#374151)', image: '/images/recharge-porte-mine-5mm.png', imageFit: 'cover' },
  { slug: 'porte-gomme', name: 'Porte gomme',                          price: 20, tag: 'Sans poussière',        gradient: 'linear-gradient(135deg,#78350F,#F59E0B)', image: '/images/porte-gomme.png', imageFit: 'cover' },
  { slug: 'gomme-electrique', name: 'Gomme électrique',                price: 75, tag: 'Gommage instantané',    gradient: 'linear-gradient(135deg,#0369A1,#38BDF8)', image: '/images/gomme-electrique.png', imageFit: 'cover' },
  { slug: 'papier-a1', name: 'Papier A1',                              price: 15, tag: 'Grand format',          gradient: 'linear-gradient(135deg,#0E4D6E,#0D9488)', image: '/images/papier-a1.png', imageFit: 'cover' },
  { slug: 'papier-a3', name: 'Papier A3 (paquet)',                     price: 35, tag: 'Qualité pro',           gradient: 'linear-gradient(135deg,#065F46,#059669)', image: '/images/papier-a3.png', imageFit: 'cover', fixedQuantity: 10 },
  { slug: 'carton-plume-3mm', name: 'Carton plume 3mm',                price: 70, tag: 'Coupe précise',         gradient: 'linear-gradient(135deg,#1A1BA0,#2D2FC4)', image: '/images/carton-plume-3mm.png', imageFit: 'cover' },
  { slug: 'carton-plume-5mm', name: 'Carton plume 5mm',                price: 75, tag: 'Structure solide',      gradient: 'linear-gradient(135deg,#2D2FC4,#6B21A8)', image: '/images/carton-plume-5mm.png', imageFit: 'cover' },
  { slug: 'marqueur-noir-permanent', name: 'Marqueur Noir Permanent M',price: 15, tag: 'Encre permanente',      gradient: 'linear-gradient(135deg,#18181B,#3F3F46)', image: '/images/marqueur-noir-permanent.png', imageFit: 'cover' },
  { slug: 'porte-mine-5mm', name: 'Porte-mine 5mm',                    price: 15, tag: 'Trait constant',        gradient: 'linear-gradient(135deg,#1E3A8A,#3B82F6)', image: '/images/porte-mine-5mm.png', imageFit: 'cover' },
  { slug: 'porte-mine-7mm', name: 'Porte-mine 7mm',                    price: 15, tag: 'Prise en main solide',  gradient: 'linear-gradient(135deg,#312E81,#4F46E5)', image: '/images/porte-mine-7mm.png', imageFit: 'cover' },
  { slug: 'raisin', name: 'Raisin',                                    price: 7, tag: 'Texture premium',       gradient: 'linear-gradient(135deg,#134E4A,#0891B2)', image: '/images/raisin.png', imageFit: 'cover' },
  { slug: 'uhu', name: 'UHU',                                          price: 17, tag: 'Adhérence forte',       gradient: 'linear-gradient(135deg,#7F1D1D,#EF4444)', image: '/images/uhu.png', imageFit: 'cover' },
  { slug: 'crayon-brosse', name: 'Crayon Brosse', price: 20, tag: 'Rendu artistique', gradient: 'linear-gradient(135deg,#9D174D,#F472B6)', image: '/images/Crayon%20Brosse.png', imageFit: 'cover' },
  { slug: 'marqueur-noir-permanent-s', name: 'Marqueur Noir permanent S', price: 15, tag: 'Trait fin net', gradient: 'linear-gradient(135deg,#0F172A,#475569)', image: '/images/Marqueur%20Noir%20permanent%20S.png', imageFit: 'cover' },
  { slug: 'regle-30cm-plastique', name: 'Règle 30cm plastique', price: 10, tag: 'Mesure fiable', gradient: 'linear-gradient(135deg,#0F766E,#2DD4BF)', image: '/images/R%C3%A8gle%2030cm%20plastique.png', imageFit: 'cover' },
  { slug: 'regle-50cm-plastique', name: 'Règle 50cm plastique', price: 15, tag: 'Tracé grand format', gradient: 'linear-gradient(135deg,#0369A1,#22D3EE)', image: '/images/R%C3%A8gle%2050cm%20plastique.png', imageFit: 'cover' },
  { slug: 'regle-kutch', name: 'Règle Kutch', price: 70, tag: 'Tracé sur mesure', gradient: 'linear-gradient(135deg,#7C2D12,#FB923C)', image: '/images/R%C3%A8gle%20Kutch.png', imageFit: 'cover' },
  { slug: 'scotch-tesa', name: 'Scotch Tesa', price: 35, tag: 'Fixation propre', gradient: 'linear-gradient(135deg,#B91C1C,#F87171)', image: '/images/Scotch%20Tesa.png', imageFit: 'cover' },
  { slug: 'trace-lettres-grand', name: 'Trace lettres (grand)', price: 15, tag: 'Lettres nettes', gradient: 'linear-gradient(135deg,#4C1D95,#A78BFA)', image: '/images/Trace%20lettres%20%28%20grand%20%29.png', imageFit: 'cover' },
  { slug: 'trace-lettres-petit', name: 'Trace lettres (petit)', price: 10, tag: 'Écriture précise', gradient: 'linear-gradient(135deg,#3730A3,#818CF8)', image: '/images/Trace%20Lettres%20%28%20petit%20%29.png', imageFit: 'cover' },
  { slug: 'trace-meuble-1-50', name: 'Trace meuble 1:50', price: 159, tag: 'Mobilier à l\'échelle', gradient: 'linear-gradient(135deg,#1E40AF,#60A5FA)', image: '/images/trace-meuble-1-50.png', imageFit: 'cover' },
  { slug: 'carnet-de-calque-a3', name: 'Carnet de Calque A3', price: 100, tag: 'Transparence idéale', gradient: 'linear-gradient(135deg,#134E4A,#14B8A6)', image: '/images/Carnet%20de%20Calque%20A3.png', imageFit: 'cover',
    // Vendu aussi à la feuille : la fiche produit propose "Au détail" / "Le paquet".
    retail: { price: 3.5, unitLabel: 'feuille', minQuantity: 4, maxQuantity: 20 } },
  { slug: 'carnet-de-croquis-a3', name: 'Carnet de Croquis A3', price: 210, tag: 'Grand format', gradient: 'linear-gradient(135deg,#7C2D12,#EA580C)', image: '/images/Carnet%20de%20Croquis%20A3.png', imageFit: 'cover' },
  { slug: 'carnet-de-croquis-a4', name: 'Carnet de Croquis A4', price: 110, tag: 'Format nomade', gradient: 'linear-gradient(135deg,#581C87,#A855F7)', image: '/images/Carnet%20de%20Croquis%20A4.png', imageFit: 'cover' },
  { slug: 'carton-gris', name: 'Carton gris', price: 25, tag: 'Maquette sobre', gradient: 'linear-gradient(135deg,#374151,#9CA3AF)', image: '/images/carton-gris.png', imageFit: 'cover',
    contentDescription: 'Carton gris pour maquettes et rendus d\'architecture.' },
  { slug: 'carton-marron', name: 'Carton marron', price: 25, tag: 'Rendu naturel', gradient: 'linear-gradient(135deg,#78350F,#B45309)', image: '/images/carton-marron.png', imageFit: 'cover',
    contentDescription: 'Carton marron pour maquettes et rendus d\'architecture.' },
  { slug: 'papier-transparent-a3', name: 'Papier transparent A3', price: 2.5, tag: 'Vendu à la feuille', gradient: 'linear-gradient(135deg,#0E7490,#67E8F9)', image: '/images/papier-transparent-a3.png', imageFit: 'cover',
    contentDescription: 'Feuille de papier transparent A3, vendue à la feuille.',
    // Vendu uniquement à la feuille, minimum 2 (fiche produit et panier).
    unitLabel: 'feuille', minQuantity: 2 },
]

export const PRODUCTS = CATALOG.map(p => ({ ...p, outOfStock: OUT_OF_STOCK_SLUGS.includes(p.slug) }))

export function isOutOfStock(slug) {
  return Boolean(PRODUCTS.find(p => p.slug === slug)?.outOfStock)
}

// Minuscules + suppression des accents : "criterium" trouve "Critérium".
function normalize(str) {
  return str.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function SearchBar({ value, onChange }) {
  const [focused, setFocused] = useState(false)

  return (
    <div style={{ position: 'relative', maxWidth: '520px', margin: '28px auto 0' }}>
      <span aria-hidden="true" style={{
        position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)',
        display: 'flex', color: focused ? '#FFD600' : 'rgba(255,255,255,0.45)',
        pointerEvents: 'none', transition: 'color 0.2s',
      }}>
        <SearchIcon />
      </span>
      <input
        type="text"
        role="searchbox"
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={e => { if (e.key === 'Escape') onChange('') }}
        placeholder="Rechercher un produit..."
        aria-label="Rechercher un produit"
        style={{
          width: '100%', boxSizing: 'border-box',
          background: 'rgba(255,255,255,0.06)',
          border: `1px solid ${focused ? 'rgba(255,214,0,0.6)' : 'rgba(255,255,255,0.14)'}`,
          boxShadow: focused ? '0 0 0 4px rgba(255,214,0,0.12)' : 'none',
          color: '#fff', fontFamily: 'Rubik, sans-serif', fontSize: '15px',
          padding: '15px 52px 15px 52px', borderRadius: '100px',
          outline: 'none', transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Effacer la recherche"
          style={{
            position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
            width: '32px', height: '32px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.1)', color: '#fff',
            border: 'none', cursor: 'pointer', padding: 0,
          }}
        >
          <ClearIcon />
        </button>
      )}
    </div>
  )
}

function TiltCard({ product, index }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [hov, setHov] = useState(false)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotX = useTransform(my, [-0.5, 0.5], [12, -12])
  const rotY = useTransform(mx, [-0.5, 0.5], [-12, 12])
  const sRX  = useSpring(rotX, { stiffness: 150, damping: 18 })
  const sRY  = useSpring(rotY, { stiffness: 150, damping: 18 })
  const spX  = useTransform(mx, [-0.5, 0.5], ['15%', '85%'])
  const spY  = useTransform(my, [-0.5, 0.5], ['15%', '85%'])
  const spotBg = useMotionTemplate`radial-gradient(circle at ${spX} ${spY}, rgba(255,255,255,0.12) 0%, transparent 55%)`

  const onMove = (e) => {
    if (reduce) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => { mx.set(0); my.set(0); setHov(false) }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40, scale: 0.93 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      style={{
        rotateX: reduce ? 0 : sRX,
        rotateY: reduce ? 0 : sRY,
        transformPerspective: 900,
        position: 'relative',
        zIndex: hov ? 2 : 1,
      }}
      onMouseEnter={() => setHov(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {/* Mouse spotlight */}
      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{
            position: 'absolute', inset: 0,
            background: spotBg,
            borderRadius: 'var(--radius)',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        />
      )}

      {/* Card shell — controls all hover variants */}
      <motion.div
        animate={hov ? 'hover' : 'idle'}
        variants={{
          idle: { boxShadow: '0 0 0 1px rgba(255,255,255,0.08)' },
          hover: { boxShadow: '0 0 0 1px rgba(255,214,0,0.45), 0 24px 60px rgba(45,47,196,0.55), 0 0 50px rgba(255,214,0,0.1)' },
        }}
        style={{
          background: 'var(--card-bg)',
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
          cursor: 'pointer',
        }}
      >
        {/* Image / gradient area */}
        <div style={{
          height: '180px',
          background: product.gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', overflow: 'hidden',
        }}>
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              style={{
                position: 'absolute', inset: 0,
                width: '100%', height: '100%',
                objectFit: product.imageFit || 'contain',
                objectPosition: product.imagePosition || 'center',
                zIndex: 0,
                filter: product.outOfStock ? 'grayscale(0.85) brightness(0.6)' : 'none',
              }}
            />
          )}

          {product.outOfStock && (
            <OutOfStockBadge style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 4 }} />
          )}

          {/* Shimmer sweep — reacts to parent hover variant */}
          <motion.div
            variants={{
              idle: { x: '-130%' },
              hover: { x: '260%', transition: { duration: 0.65, ease: 'easeInOut' } },
            }}
            aria-hidden="true"
            style={{
              position: 'absolute', top: 0, left: 0, bottom: 0,
              width: '55%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
              skewX: -12,
              zIndex: 2, pointerEvents: 'none',
            }}
          />

          {/* Specular highlight */}
          <div aria-hidden="true" style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'radial-gradient(circle at 72% 28%, rgba(255,255,255,0.18), transparent 55%)',
          }} />

          {/* Icon — bounces on hover (placeholder only, hidden once a real photo is set) */}
          {!product.image && (
            <motion.div
              variants={{
                idle: { scale: 1, rotate: 0 },
                hover: { scale: 1.14, rotate: -7, transition: { type: 'spring', stiffness: 220, damping: 12 } },
              }}
              style={{
                position: 'relative', zIndex: 1,
                width: '72px', height: '72px',
                background: 'rgba(255,255,255,0.15)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              {product.icon}
            </motion.div>
          )}

          {!product.image && (
            <div style={{
              position: 'absolute', bottom: 8, right: 8, zIndex: 3,
              background: 'rgba(0,0,0,0.45)',
              color: 'rgba(255,255,255,0.4)',
              fontSize: '9px', padding: '2px 6px',
              borderRadius: '4px', fontFamily: 'Rubik, sans-serif',
            }}>
              📸 ajouter photo
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: '16px 18px 18px' }}>
          <div style={{ fontSize: '10px', fontWeight: 600, color: '#FFD600', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>
            {product.tag}
          </div>
          <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '16px', color: '#fff', lineHeight: 1.3 }}>
            {product.name}
          </h3>
          <div style={{
            display: 'inline-block', marginTop: '10px',
            fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '15px',
            color: '#06071E', background: '#FFD600',
            padding: '4px 12px', borderRadius: '100px',
          }}>
            {product.price} MAD
          </div>
          <motion.div
            variants={{
              idle: { x: 0, opacity: 0.45, color: 'rgba(255,255,255,0.45)' },
              hover: { x: 5, opacity: 1, color: '#FFD600', transition: { duration: 0.2 } },
            }}
            style={{ marginTop: '14px', fontSize: '12px', fontFamily: 'Rubik, sans-serif', display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <span>→</span> {product.outOfStock ? 'Bientôt de retour' : 'Dispo en story'}
          </motion.div>

          {product.outOfStock ? (
            <span
              aria-disabled="true"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginTop: '14px',
                background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)',
                border: '1px solid rgba(255,255,255,0.12)',
                fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '13px',
                padding: '10px 16px', borderRadius: '100px',
                cursor: 'not-allowed',
              }}
            >
              Indisponible
            </span>
          ) : (
            <Link
              to={`/commander/${product.slug}`}
              onClick={e => e.stopPropagation()}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginTop: '14px',
                background: '#FFD600', color: '#06071E',
                fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '13px',
                padding: '11px 16px', borderRadius: '100px',
                textDecoration: 'none', cursor: 'pointer',
              }}
            >
              {ORDERS_PAUSED ? 'Voir le produit' : 'Commander'}
            </Link>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Products() {
  const reduce = useReducedMotion()
  const [query, setQuery] = useState('')

  const q = normalize(query)
  const matches = q ? PRODUCTS.filter(p => normalize(p.name).includes(q)) : PRODUCTS

  return (
    <section style={{
      padding: '100px 24px',
      background: 'var(--bg-dark)',
      position: 'relative', overflow: 'hidden',
    }}>
      <div aria-hidden="true" style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
        background: 'linear-gradient(90deg, transparent, rgba(255,214,0,0.35), transparent)',
      }} />

      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65 }}
          style={{ textAlign: 'center', marginBottom: '68px' }}
        >
          <span style={{
            display: 'inline-block',
            background: 'rgba(255,214,0,0.14)',
            border: '1px solid rgba(255,214,0,0.32)',
            color: '#FFD600', fontFamily: 'Outfit, sans-serif',
            fontWeight: 600, fontSize: '12px', letterSpacing: '1.5px',
            textTransform: 'uppercase', padding: '5px 14px',
            borderRadius: '100px', marginBottom: '20px',
          }}>
            Produits disponibles
          </span>
          <h2 style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 900,
            fontSize: 'clamp(28px, 4vw, 50px)', color: '#fff', letterSpacing: '-1.2px',
          }}>
            Tout ce qu&apos;il te faut
          </h2>
          <SearchBar value={query} onChange={setQuery} />
        </motion.div>

        <ShippingBanner />

        {/* Grid */}
        {matches.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: '22px',
          }}>
            {matches.map((p, i) => <TiltCard key={p.name} product={p} index={i} />)}
          </div>
        )}

        {matches.length === 0 && (
          <div role="status" style={{
            textAlign: 'center', padding: '56px 24px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px dashed rgba(255,255,255,0.14)',
            borderRadius: 'var(--radius)',
          }}>
            <p style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '18px', color: '#fff', margin: 0 }}>
              Aucun produit trouvé pour &laquo;&nbsp;<span style={{ color: '#FFD600' }}>{query.trim()}</span>&nbsp;&raquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{
                marginTop: '18px',
                background: '#FFD600', color: '#06071E',
                fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '13px',
                padding: '10px 22px', borderRadius: '100px',
                border: 'none', cursor: 'pointer',
              }}
            >
              Voir tout le catalogue
            </button>
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          style={{ textAlign: 'center', marginTop: '60px' }}
        >
          <motion.a
            href="https://www.instagram.com/uir.archi.tools"
            target="_blank" rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '10px',
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.14)',
              color: '#fff', fontFamily: 'Outfit, sans-serif',
              fontWeight: 700, fontSize: '16px',
              padding: '14px 30px', borderRadius: '100px',
              textDecoration: 'none', cursor: 'pointer',
            }}
            whileHover={reduce ? {} : {
              scale: 1.04,
              background: 'rgba(255,255,255,0.13)',
              borderColor: 'rgba(255,255,255,0.3)',
            }}
            whileTap={reduce ? {} : { scale: 0.97 }}
          >
            <IGIcon />
            Voir le stock complet sur Instagram
          </motion.a>
        </motion.div>
      </div>
    </section>
  )
}

/* ─── Icons ─── */

function SearchIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
}

function ClearIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
}

function IGIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
}
