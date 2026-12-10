// Environment configuration.
//
// Every Firebase / Cloudinary / CMS identifier is read from `import.meta.env`
// (VITE_* variables). There are no hardcoded fallbacks: when a required value
// is missing, the app surfaces exactly which variable is absent and disables the
// dependent feature instead of silently using baked-in credentials.

export const FIREBASE_ENV_KEYS = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
} as const;

export const CLOUDINARY_ENV_KEYS = {
  cloudName: 'VITE_CLOUDINARY_CLOUD_NAME',
  uploadPreset: 'VITE_CLOUDINARY_UPLOAD_PRESET',
} as const;

export const APP_ID_ENV_KEY = 'VITE_APP_ID';
export const CMS_COLLECTION_ENV_KEY = 'VITE_CMS_COLLECTION';

export type FirebaseEnvConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
};

export type CloudinaryEnvConfig = {
  cloudName: string;
  uploadPreset: string;
};

export type ResolvedEnv = {
  firebase: FirebaseEnvConfig | null;
  cloudinary: CloudinaryEnvConfig | null;
  appId: string;
  cmsCollection: string;
  /** Every required VITE_* variable that is missing or blank. */
  missing: string[];
  missingFirebase: string[];
  missingCloudinary: string[];
  /** True only when Firestore can be addressed safely. */
  firestoreReady: boolean;
};

export type EnvSource = Record<string, unknown>;

function readValue(source: EnvSource, key: string): string {
  const value = source ? source[key] : undefined;
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Pure, testable environment resolver. Pass `import.meta.env` in the browser or
 * a plain object in unit tests.
 */
export function resolveEnv(source: EnvSource = {}): ResolvedEnv {
  const firebaseEntries = Object.entries(FIREBASE_ENV_KEYS) as Array<[keyof FirebaseEnvConfig, string]>;
  const cloudinaryEntries = Object.entries(CLOUDINARY_ENV_KEYS) as Array<[keyof CloudinaryEnvConfig, string]>;

  const missingFirebase = firebaseEntries
    .filter(([, envKey]) => readValue(source, envKey).length === 0)
    .map(([, envKey]) => envKey);

  const missingCloudinary = cloudinaryEntries
    .filter(([, envKey]) => readValue(source, envKey).length === 0)
    .map(([, envKey]) => envKey);

  const appId = readValue(source, APP_ID_ENV_KEY);
  const cmsCollection = readValue(source, CMS_COLLECTION_ENV_KEY);

  const missing = [...missingFirebase, ...missingCloudinary];
  if (!appId) {
    missing.push(APP_ID_ENV_KEY);
  }
  if (!cmsCollection) {
    missing.push(CMS_COLLECTION_ENV_KEY);
  }

  const firebase = missingFirebase.length === 0
    ? {
        apiKey: readValue(source, FIREBASE_ENV_KEYS.apiKey),
        authDomain: readValue(source, FIREBASE_ENV_KEYS.authDomain),
        projectId: readValue(source, FIREBASE_ENV_KEYS.projectId),
        messagingSenderId: readValue(source, FIREBASE_ENV_KEYS.messagingSenderId),
        appId: readValue(source, FIREBASE_ENV_KEYS.appId),
      }
    : null;

  const cloudinary = missingCloudinary.length === 0
    ? {
        cloudName: readValue(source, CLOUDINARY_ENV_KEYS.cloudName),
        uploadPreset: readValue(source, CLOUDINARY_ENV_KEYS.uploadPreset),
      }
    : null;

  return {
    firebase,
    cloudinary,
    appId,
    cmsCollection,
    missing,
    missingFirebase,
    missingCloudinary,
    firestoreReady: Boolean(firebase && appId && cmsCollection),
  };
}

export const env = resolveEnv(
  (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: EnvSource }).env) || {},
);
