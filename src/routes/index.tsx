import { createFileRoute } from '@tanstack/react-router';
import App from '../App.jsx';

const SITE = 'https://youssefhagag.is-a.dev';

export const Route = createFileRoute('/')({
  head: () => ({
    links: [
      { rel: 'canonical', href: `${SITE}/` },
      { rel: 'alternate', hrefLang: 'en', href: `${SITE}/en` },
      { rel: 'alternate', hrefLang: 'ar', href: `${SITE}/ar` },
      { rel: 'alternate', hrefLang: 'x-default', href: `${SITE}/` },
    ],
  }),
  component: App,
});
