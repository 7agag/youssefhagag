import { describe, expect, it } from 'vitest'
import {
  APP_ID_ENV_KEY,
  CMS_COLLECTION_ENV_KEY,
  CLOUDINARY_ENV_KEYS,
  FIREBASE_ENV_KEYS,
  resolveEnv,
  type EnvSource,
} from '../src/lib/env'

const fullEnv: EnvSource = {
  VITE_FIREBASE_API_KEY: 'test-api-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'test.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'test-project',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '1234567890',
  VITE_FIREBASE_APP_ID: '1:1234567890:web:abcdef',
  VITE_APP_ID: 'youssef-dev-portfolio',
  VITE_CMS_COLLECTION: 'portfolio_cms',
  VITE_CLOUDINARY_CLOUD_NAME: 'ai754nfs',
  VITE_CLOUDINARY_UPLOAD_PRESET: 'portfolio',
}

describe('environment resolution', () => {
  it('builds Firebase and Cloudinary configs when every variable is present', () => {
    const env = resolveEnv(fullEnv)

    expect(env.missing).toEqual([])
    expect(env.firestoreReady).toBe(true)
    expect(env.firebase).toEqual({
      apiKey: 'test-api-key',
      authDomain: 'test.firebaseapp.com',
      projectId: 'test-project',
      messagingSenderId: '1234567890',
      appId: '1:1234567890:web:abcdef',
    })
    expect(env.cloudinary).toEqual({
      cloudName: 'ai754nfs',
      uploadPreset: 'portfolio',
    })
    expect(env.appId).toBe('youssef-dev-portfolio')
    expect(env.cmsCollection).toBe('portfolio_cms')
  })

  it('never invents credentials when variables are absent', () => {
    const env = resolveEnv({})

    expect(env.firebase).toBeNull()
    expect(env.cloudinary).toBeNull()
    expect(env.firestoreReady).toBe(false)
    expect(env.appId).toBe('')
    expect(env.cmsCollection).toBe('')
    expect(env.missing).toEqual(expect.arrayContaining([
      ...Object.values(FIREBASE_ENV_KEYS),
      ...Object.values(CLOUDINARY_ENV_KEYS),
      APP_ID_ENV_KEY,
      CMS_COLLECTION_ENV_KEY,
    ]))
  })

  it('disables Cloudinary independently while Firestore stays ready', () => {
    const env = resolveEnv({
      ...fullEnv,
      [CLOUDINARY_ENV_KEYS.cloudName]: '',
      [CLOUDINARY_ENV_KEYS.uploadPreset]: '   ',
    })

    expect(env.firestoreReady).toBe(true)
    expect(env.firebase).not.toBeNull()
    expect(env.cloudinary).toBeNull()
    expect(env.missingCloudinary).toEqual([
      CLOUDINARY_ENV_KEYS.cloudName,
      CLOUDINARY_ENV_KEYS.uploadPreset,
    ])
  })

  it('treats blank values as missing', () => {
    const env = resolveEnv({ ...fullEnv, VITE_FIREBASE_API_KEY: '   ' })

    expect(env.firebase).toBeNull()
    expect(env.firestoreReady).toBe(false)
    expect(env.missing).toContain('VITE_FIREBASE_API_KEY')
  })

  it('requires the app id and CMS collection for Firestore paths', () => {
    const env = resolveEnv({
      ...fullEnv,
      VITE_APP_ID: '',
      VITE_CMS_COLLECTION: '',
    })

    expect(env.firebase).not.toBeNull()
    expect(env.firestoreReady).toBe(false)
    expect(env.missing).toEqual(expect.arrayContaining([APP_ID_ENV_KEY, CMS_COLLECTION_ENV_KEY]))
  })
})
