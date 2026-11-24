// Interrupteur des commandes : mets ORDERS_PAUSED à true pour bloquer les commandes du site (redirection WhatsApp), à false pour les rouvrir.
export const ORDERS_PAUSED = true

// Même numéro WhatsApp que la section « Une question ? On est là. » (ReadyToOrderCTA).
const WA_NUMBER_LINK = 'https://wa.me/212752919680'
const WA_ORDER_MESSAGE = 'Bonjour, je voudrais passer commande sur Archi Tools.'

export const WHATSAPP_ORDER_LINK = `${WA_NUMBER_LINK}?text=${encodeURIComponent(WA_ORDER_MESSAGE)}`
