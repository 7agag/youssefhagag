import { createFileRoute, redirect } from '@tanstack/react-router';
import App from '../App.jsx';

const SITE = 'https://youssefhagag.is-a.dev';

export const Route = createFileRoute('/$lang')({
  beforeLoad: ({ params }) => {
    if (params.lang !== 'en' && params.lang !== 'ar') {
      throw redirect({ to: '/' });
    }
  },
  head: ({ params }) => ({
    meta: [
      {
        title: params.lang === 'ar'
          ? 'يوسف حجاج — مطور Flutter | تطبيقات مباشرة على Google Play و App Store'
          : 'Youssef Hagag — Flutter Developer | Live apps on Google Play & App Store',
      },
      { property: 'og:locale', content: params.lang === 'ar' ? 'ar_EG' : 'en_US' },
    ],
    links: [
      { rel: 'canonical', href: `${SITE}/${params.lang}` },
      { rel: 'alternate', hrefLang: 'en', href: `${SITE}/en` },
      { rel: 'alternate', hrefLang: 'ar', href: `${SITE}/ar` },
      { rel: 'alternate', hrefLang: 'x-default', href: `${SITE}/` },
    ],
  }),
  component: App,
});
