export type Brief = { name: string; contact: string; purpose: string; message: string }
export const WHATSAPP_NUMBER = '201205500464'
export const EMAIL = 'youssef.ali.hagag@gmail.com'
export function buildBriefMessage({ name, contact, purpose, message }: Brief) {
  return `Hi Youssef, I'm ${name}. I'm reaching out about: ${purpose}.\n\n${message}\n\nYou can reach me on: ${contact}`
}
export function buildWhatsAppUrl(brief: Brief) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildBriefMessage(brief))}`
}
export function buildEmailUrl(brief: Brief) {
  const subject = `${brief.purpose} — via portfolio`
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBriefMessage(brief))}`
}
export function isSnapshotVisible(card: { visible: boolean; value: string | number | null }) {
  return card.visible && card.value !== null && String(card.value).trim().length > 0
}
