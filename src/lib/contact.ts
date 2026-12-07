export type Brief = { name: string; contact: string; purpose: string; message: string }

export function buildBriefMessage({ name, contact, purpose, message }: Brief) {
  return `Hi Youssef, I'm ${name}. I'm reaching out about: ${purpose}.\n\n${message}\n\nYou can reach me on: ${contact}`
}

export function buildWhatsAppUrl(brief: Brief, whatsapp: string) {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(buildBriefMessage(brief))}`
}

export function buildEmailUrl(brief: Brief, email: string) {
  const subject = `${brief.purpose} — via portfolio`
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBriefMessage(brief))}`
}

export function isSnapshotVisible(card: { visible: boolean; value: string | number | null }) {
  return card.visible && card.value !== null && String(card.value).trim().length > 0
}
