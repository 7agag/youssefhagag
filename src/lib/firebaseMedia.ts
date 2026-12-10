// Browser-only Firebase Storage helpers for portfolio media.
//
// Screen images, the portrait and the CV PDF are uploaded as real files to
// Firebase Storage. Firestore only ever stores the resulting download URL, so
// no base64 payload is written to a document.

import type { FirebaseApp } from 'firebase/app';
import { getDownloadURL, getStorage, ref, uploadBytes, type FirebaseStorage } from 'firebase/storage';
import {
  buildStoragePath,
  collectEmbeddedMedia,
  type PortfolioRecord,
} from './portfolioSchema';

let storageInstance: FirebaseStorage | null = null;

/** Initializes the Storage handle once, from the already-created Firebase app. */
export function initFirebaseMedia(app: FirebaseApp | null): FirebaseStorage | null {
  storageInstance = app ? getStorage(app) : null;
  return storageInstance;
}

export function hasFirebaseMedia(): boolean {
  return Boolean(storageInstance);
}

/**
 * Resizes an image to `maxWidth` and encodes it as WebP. Returns a Blob so the
 * caller can upload it directly instead of creating a data URL.
 */
export function compressImageToBlob(
  file: File | Blob,
  maxWidth: number,
  quality = 0.85,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Image compression requires a browser environment'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      try {
        const width = image.width || 1;
        const height = image.height || 1;
        const scale = Math.min(1, maxWidth / width);
        const targetWidth = Math.max(1, Math.round(width * scale));
        const targetHeight = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const context = canvas.getContext('2d');
        if (!context) {
          throw new Error('Canvas is not supported');
        }

        context.drawImage(image, 0, 0, targetWidth, targetHeight);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(objectUrl);
          if (blob) {
            resolve(blob);
          }
          else {
            reject(new Error('Image compression failed'));
          }
        }, 'image/webp', quality);
      }
      catch (error) {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image'));
    };

    image.src = objectUrl;
  });
}

/** Uploads a blob to Firebase Storage and returns its public download URL. */
export async function uploadMediaBlob(
  blob: Blob,
  path: string,
  contentType?: string,
): Promise<string> {
  if (!storageInstance) {
    throw new Error('Firebase Storage is not configured');
  }

  const target = ref(storageInstance, path);
  await uploadBytes(target, blob, {
    contentType: contentType || blob.type || 'application/octet-stream',
    cacheControl: 'public,max-age=31536000,immutable',
  });
  return getDownloadURL(target);
}

function extensionForMimeType(mimeType: string): string {
  const value = (mimeType || '').toLowerCase();
  if (value.includes('pdf')) return 'pdf';
  if (value.includes('png')) return 'png';
  if (value.includes('jpeg') || value.includes('jpg')) return 'jpg';
  if (value.includes('webp')) return 'webp';
  if (value.includes('gif')) return 'gif';
  if (value.includes('avif')) return 'avif';
  if (value.includes('svg')) return 'svg';
  return 'bin';
}

/**
 * Uploads any legacy base64 image/PDF data URLs found in the portfolio and
 * replaces them with Storage download URLs.
 *
 * The passed object is cloned first; the caller receives the migrated copy.
 * Throws if any upload fails, so a save can abort without publishing a mix of
 * embedded and hosted media.
 */
export async function migrateEmbeddedMediaToStorage(
  data: PortfolioRecord,
  appId: string,
  onProgress?: (done: number, total: number) => void,
): Promise<PortfolioRecord> {
  const clone = JSON.parse(JSON.stringify(data)) as PortfolioRecord;
  const entries = collectEmbeddedMedia(clone);

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    const response = await fetch(entry.value);
    if (!response.ok) {
      throw new Error(`Could not read embedded media at ${entry.path}`);
    }

    const blob = await response.blob();
    const mimeType = blob.type || 'application/octet-stream';
    const path = buildStoragePath(
      appId,
      ['migrated'],
      `media-${index + 1}`,
      extensionForMimeType(mimeType),
    );

    const url = await uploadMediaBlob(blob, path, mimeType);
    (entry.owner as Record<string | number, any>)[entry.key] = url;
    onProgress?.(index + 1, entries.length);
  }

  return clone;
}
