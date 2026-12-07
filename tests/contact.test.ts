import { describe, expect, it } from 'vitest'
import { buildBriefMessage, buildEmailUrl, buildWhatsAppUrl, isSnapshotVisible } from '../src/lib/contact'

const brief = { name: 'Mina', contact: 'mina@example.com', purpose: 'Freelance project', message: 'Build an app for booking.' }
const channels = { email: 'hello@example.com', whatsapp: '15551234567' }

describe('brief message builders', () => {
  it('builds the agreed message body', () => {
    expect(buildBriefMessage(brief)).toBe("Hi Youssef, I'm Mina. I'm reaching out about: Freelance project.\n\nBuild an app for booking.\n\nYou can reach me on: mina@example.com")
  })
  it('encodes the WhatsApp message', () => {
    const url = new URL(buildWhatsAppUrl(brief, channels.whatsapp))
    expect(url.hostname).toBe('wa.me')
    expect(url.pathname).toBe('/15551234567')
    expect(url.searchParams.get('text')).toContain('Hi Youssef, I\'m Mina.')
  })
  it('encodes email subject and body', () => {
    const url = new URL(buildEmailUrl(brief, channels.email))
    expect(url.protocol).toBe('mailto:')
    expect(url.pathname).toBe('hello@example.com')
    expect(url.searchParams.get('subject')).toBe('Freelance project — via portfolio')
    expect(url.searchParams.get('body')).toContain('Build an app for booking.')
  })
})

describe('snapshot visibility', () => {
  it('only shows cards marked visible with a real value', () => {
    expect(isSnapshotVisible({ visible: true, value: '100+' })).toBe(true)
    expect(isSnapshotVisible({ visible: false, value: '12%' })).toBe(false)
    expect(isSnapshotVisible({ visible: true, value: null })).toBe(false)
    expect(isSnapshotVisible({ visible: true, value: '' })).toBe(false)
  })
})
