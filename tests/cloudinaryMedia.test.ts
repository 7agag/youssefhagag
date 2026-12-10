import { describe, expect, it } from 'vitest'
import {
  buildCloudinaryUploadUrl,
  makeUploadFileName,
  parseCloudinaryResponse,
} from '../src/lib/cloudinaryMedia'

describe('cloudinary upload url', () => {
  it('builds the unsigned auto-upload endpoint for the cloud name', () => {
    expect(buildCloudinaryUploadUrl('ai754nfs')).toBe(
      'https://api.cloudinary.com/v1_1/ai754nfs/auto/upload',
    )
  })

  it('encodes unusual cloud names and rejects empty values', () => {
    expect(buildCloudinaryUploadUrl('my cloud')).toBe(
      'https://api.cloudinary.com/v1_1/my%20cloud/auto/upload',
    )
    expect(() => buildCloudinaryUploadUrl('   ')).toThrow(/cloud name is missing/i)
  })
})

describe('cloudinary response parsing', () => {
  it('returns the secure url and lightweight metadata', () => {
    const upload = parseCloudinaryResponse({
      secure_url: 'https://res.cloudinary.com/ai754nfs/image/upload/v1/portfolio/a.webp',
      public_id: 'portfolio/a',
      bytes: 1234,
    })

    expect(upload).toEqual({
      url: 'https://res.cloudinary.com/ai754nfs/image/upload/v1/portfolio/a.webp',
      publicId: 'portfolio/a',
      bytes: 1234,
    })
  })

  it('rejects responses without an HTTPS secure url', () => {
    expect(() => parseCloudinaryResponse({ secure_url: 'http://insecure.example/a.webp' }))
      .toThrow(/secure HTTPS URL/i)
    expect(() => parseCloudinaryResponse({ secure_url: 'data:image/webp;base64,AAAA' }))
      .toThrow(/secure HTTPS URL/i)
    expect(() => parseCloudinaryResponse(null)).toThrow(/secure HTTPS URL/i)
  })

  it('surfaces the Cloudinary error message', () => {
    expect(() => parseCloudinaryResponse({ error: { message: 'Upload preset not found' } }))
      .toThrow('Upload preset not found')
  })
})

describe('upload file names', () => {
  it('produces unique, sanitized names with the requested extension', () => {
    const first = makeUploadFileName('Screen 01', 'webp')
    const second = makeUploadFileName('Screen 01', 'webp')

    expect(first).toMatch(/^screen-01-\d+-[a-z0-9]+\.webp$/)
    expect(second).toMatch(/^screen-01-\d+-[a-z0-9]+\.webp$/)
    expect(first).not.toBe(second)
  })

  it('falls back to safe defaults', () => {
    expect(makeUploadFileName('', '')).toMatch(/^asset-\d+-[a-z0-9]+\.bin$/)
  })
})
