type EventProps = Record<string, string | number | boolean | undefined>
export function track(event: string, props: EventProps = {}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('portfolio:analytics', { detail: { event, props, at: Date.now() } }))
  // Add Plausible, Umami, or GA4 here when the production property is configured.
  const w = window as Window & { plausible?: (name: string, options?: { props: EventProps }) => void }
  w.plausible?.(event, { props })
}
