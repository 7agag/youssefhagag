const CV_DOWNLOAD_FILE_NAME = 'Youssef-Ali-Hagag-CV.pdf';

export type CvDownloadStatus = 'idle' | 'loading' | 'done' | 'error';

export function getCvDownloadLabel(locale: 'en' | 'ar', status: CvDownloadStatus): string {
  const labels = {
    en: {
      idle: 'Download CV',
      loading: 'Downloading...',
      done: 'Done',
      error: 'Try again',
    },
    ar: {
      idle: 'تحميل الـ CV',
      loading: 'جاري التحميل...',
      done: 'تم التحميل',
      error: 'أعد المحاولة',
    },
  };
  return labels[locale][status];
}

export function getCloudinaryAttachmentUrl(url: string): string {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  }
  catch {
    return url;
  }

  if (parsedUrl.hostname !== 'res.cloudinary.com') {
    return url;
  }

  const pathSegments = parsedUrl.pathname.split('/');
  const uploadIndex = pathSegments.indexOf('upload');
  if (uploadIndex < 0 || !parsedUrl.pathname.includes('/upload/')) {
    return url;
  }

  const alreadyHasAttachment = pathSegments
    .slice(uploadIndex + 1)
    .some((segment) => segment.split(',').some((transformation) =>
      transformation === 'fl_attachment' || transformation.startsWith('fl_attachment:'),
    ));

  if (alreadyHasAttachment) {
    return url;
  }

  pathSegments.splice(uploadIndex + 1, 0, 'fl_attachment');
  parsedUrl.pathname = pathSegments.join('/');
  return parsedUrl.toString();
}

export function isMobileDownloadEnvironment(userAgent: string): boolean {
  return /android|iphone|ipad|ipod|mobile|webview|linkedinapp|instagram|fban|fbav|fb_iab|whatsapp|line\/|tiktok|snapchat|;\s*wv\)/i.test(userAgent);
}

export { CV_DOWNLOAD_FILE_NAME };
