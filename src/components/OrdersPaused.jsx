import { WHATSAPP_ORDER_LINK } from '../config/orders'

// Composants affichés uniquement quand ORDERS_PAUSED est true (src/config/orders.js).

export function WhatsAppOrderButton({ fullWidth = false, size = 'md', style }) {
  const big = size === 'lg'
  return (
    <a
      href={WHATSAPP_ORDER_LINK}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-order-btn"
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
        width: fullWidth ? '100%' : undefined,
        background: '#FFD600', color: '#06071E',
        fontFamily: 'Outfit, sans-serif', fontWeight: 800,
        fontSize: big ? '17px' : '14px',
        padding: big ? '17px 30px' : '11px 22px',
        borderRadius: '100px',
        boxShadow: '0 0 30px rgba(255,214,0,0.35)',
        textDecoration: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <WhatsAppIcon size={big ? 20 : 16} />
      Commander sur WhatsApp
    </a>
  )
}

export function OrdersPausedBanner() {
  return (
    <div role="alert" className="orders-paused-banner">
      <p className="orders-paused-banner-text">
        ⚠️ Commandes temporairement suspendues suite à un problème technique. Pour commander, contacte-nous sur WhatsApp.
      </p>
      <WhatsAppOrderButton />
    </div>
  )
}

// Encadré qui remplace le bouton de validation (panier, formulaire de commande).
export function OrdersPausedNotice() {
  return (
    <div role="status" style={{
      background: 'linear-gradient(135deg, rgba(255,214,0,0.12), rgba(45,47,196,0.2))',
      border: '1px solid rgba(255,214,0,0.45)',
      borderRadius: 'var(--radius-sm)',
      padding: '20px 22px',
      display: 'flex', flexDirection: 'column', gap: '14px',
      textAlign: 'center',
    }}>
      <div>
        <strong style={{
          display: 'block', fontFamily: 'Outfit, sans-serif', fontWeight: 800,
          fontSize: '17px', color: '#FFD600', marginBottom: '6px',
        }}>
          Commandes temporairement suspendues
        </strong>
        <span style={{ fontFamily: 'Rubik, sans-serif', fontSize: '14px', lineHeight: 1.6, color: 'rgba(255,255,255,0.8)' }}>
          Suite à un problème technique, les commandes ne peuvent pas être validées sur le site pour le moment.
          Ton panier est conservé. Pour commander, contacte-nous sur WhatsApp.
        </span>
      </div>
      <WhatsAppOrderButton fullWidth size="lg" />
    </div>
  )
}

export function WhatsAppIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
    </svg>
  )
}
