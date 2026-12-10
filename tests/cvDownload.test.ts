import { describe, expect, it } from 'vitest'
import {
  getCvDownloadLabel,
  getCloudinaryAttachmentUrl,
  isMobileDownloadEnvironment,
} from '../src/lib/cvDownload'

describe('Cloudinary CV attachment URL', () => {
  it('adds attachment intent immediately after the upload path', () => {
    expect(getCloudinaryAttachmentUrl(
      'https://res.cloudinary.com/demo/raw/upload/v1/cv.pdf?download=1',
    )).toBe('https://res.cloudinary.com/demo/raw/upload/fl_attachment/v1/cv.pdf?download=1')
  })

  it('does not duplicate attachment intent already in the transformations', () => {
    const url = 'https://res.cloudinary.com/demo/raw/upload/fl_attachment/v1/cv.pdf'
    expect(getCloudinaryAttachmentUrl(url)).toBe(url)
    expect(getCloudinaryAttachmentUrl(
      'https://res.cloudinary.com/demo/raw/upload/w_100,fl_attachment/v1/cv.pdf',
    )).toBe('https://res.cloudinary.com/demo/raw/upload/w_100,fl_attachment/v1/cv.pdf')
  })

  it('leaves other URLs and non-upload Cloudinary URLs unchanged', () => {
    const externalUrl = 'https://files.example.com/upload/cv.pdf'
    const cloudinaryUrl = 'https://res.cloudinary.com/demo/image/fetch/cv.pdf'
    expect(getCloudinaryAttachmentUrl(externalUrl)).toBe(externalUrl)
    expect(getCloudinaryAttachmentUrl(cloudinaryUrl)).toBe(cloudinaryUrl)
  })
})

describe('bilingual CV download labels', () => {
  it.each([
    ['en', 'idle', 'Download CV'],
    ['en', 'loading', 'Downloading...'],
    ['en', 'done', 'Done'],
    ['en', 'error', 'Try again'],
    ['ar', 'idle', 'تحميل الـ CV'],
    ['ar', 'loading', 'جاري التحميل...'],
    ['ar', 'done', 'تم التحميل'],
    ['ar', 'error', 'أعد المحاولة'],
  ] as const)('shows the %s label for %s status', (locale, status, expected) => {
    expect(getCvDownloadLabel(locale, status)).toBe(expected)
  })
})

describe('mobile CV download environment detection', () => {
  it.each([
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36',
    'Mozilla/5.0 Instagram 320.0.0.0.0',
    'Mozilla/5.0 FBAN/FBIOS;FBAV/400.0.0.0.0',
    'Mozilla/5.0 LinkedInApp',
    'Mozilla/5.0 WhatsApp/2.24.0',
  ])('detects mobile or in-app user agents: %s', (userAgent) => {
    expect(isMobileDownloadEnvironment(userAgent)).toBe(true)
  })

  it('does not classify a standard desktop browser as mobile', () => {
    expect(isMobileDownloadEnvironment(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    )).toBe(false)
  })
})
