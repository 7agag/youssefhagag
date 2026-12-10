// Cloudinary media uploads.
//
// The free Firebase Spark plan cannot use Storage, so every portfolio asset
// (screens, project icons, portrait, CV PDF) is uploaded straight from the
// browser to Cloudinary with an unsigned upload preset. Firestore only ever
// receives the resulting HTTPS URL — never a base64 data URL.
//
// The preset is expected to target the `youssef-dev-portfolio` folder, so no
// `folder` field is sent with the request.

import { env } from './env';

export type CloudinaryUpload = {
  url: string;
  publicId: string;
  bytes: number;
};

/** Cloudinary's unsigned upload endpoint for a cloud name. */
export function buildCloudinaryUploadUrl(cloudName: string): string {
  const name = String(cloudName || '').trim();
  if (!name) {
    throw new Error('Cloudinary cloud name is missing (VITE_CLOUDINARY_CLOUD_NAME).');
  }
  return `https://api.cloudinary.com/v1_1/${encodeURIComponent(name)}/auto/upload`;
}

/**
 * Validates a Cloudinary upload response. Throws when Cloudinary reports an
 * error or when it does not return an HTTPS `secure_url`.
 */
export function parseCloudinaryResponse(payload: unknown): CloudinaryUpload {
  const data = payload as {
    secure_url?: unknown;
    public_id?: unknown;
    bytes?: unknown;
    error?: { message?: unknown };
  } | null;

  const errorMessage = data?.error?.message;
  if (typeof errorMessage === 'string' && errorMessage.length > 0) {
    throw new Error(errorMessage);
  }

  const url = typeof data?.secure_url === 'string' ? data.secure_url : '';
  if (!/^https:\/\//i.test(url)) {
    throw new Error('Cloudinary did not return a secure HTTPS URL.');
  }

  return {
    url,
    publicId: typeof data?.public_id === 'string' ? data.public_id : '',
    bytes: typeof data?.bytes === 'number' ? data.bytes : 0,
  };
}

/** Unique Cloudinary-safe file name so uploads never overwrite each other. */
export function makeUploadFileName(base: string, extension: string): string {
  const safeBase = String(base || 'asset')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'asset';
  const safeExtension = String(extension || 'bin')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '') || 'bin';
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${safeBase}-${suffix}.${safeExtension}`;
}

/** True only when both VITE_CLOUDINARY_* variables are present. */
export function isCloudinaryReady(): boolean {
  return Boolean(env.cloudinary);
}

/** Human-readable description of the Cloudinary configuration problem. */
export function getCloudinaryConfigError(): string {
  if (env.cloudinary) {
    return '';
  }
  const keys = env.missingCloudinary.length > 0
    ? env.missingCloudinary.join(', ')
    : 'VITE_CLOUDINARY_CLOUD_NAME, VITE_CLOUDINARY_UPLOAD_PRESET';
  return `Cloudinary is not configured. Missing: ${keys}.`;
}

/**
 * Compresses and resizes an image in the browser and returns a WebP blob, so
 * the uploaded file stays small without ever creating a base64 string.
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

/** Uploads a blob to Cloudinary and returns its secure URL and metadata. */
export async function uploadToCloudinary(file: Blob, fileName: string): Promise<CloudinaryUpload> {
  const config = env.cloudinary;
  if (!config) {
    throw new Error(getCloudinaryConfigError());
  }

  const form = new FormData();
  form.append('file', file, fileName);
  form.append('upload_preset', config.uploadPreset);

  const response = await fetch(buildCloudinaryUploadUrl(config.cloudName), {
    method: 'POST',
    body: form,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  }
  catch {
    payload = null;
  }

  if (!response.ok) {
    const message = (payload as { error?: { message?: unknown } } | null)?.error?.message;
    throw new Error(
      typeof message === 'string' && message.length > 0
        ? message
        : `Cloudinary upload failed (HTTP ${response.status}).`,
    );
  }

  return parseCloudinaryResponse(payload);
}
