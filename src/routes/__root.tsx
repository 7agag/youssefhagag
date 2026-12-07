import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import '../styles.css'

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: '#0B0B0D' },
      { title: 'Youssef Hagag — Flutter Developer | Live apps on Google Play & App Store' },
      { name: 'description', content: "Flutter developer shipping production apps with Clean Architecture and BLoC. 2 live apps on the stores. Open to roles — let's talk." },
      { property: 'og:title', content: 'Youssef Hagag — Flutter Developer' },
      { property: 'og:description', content: 'Production Flutter apps with Clean Architecture and BLoC.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://youssefhagag.is-a.dev/' },
      { property: 'og:site_name', content: 'YoussefHagag.dev' },
      { property: 'og:image', content: 'https://youssefhagag.is-a.dev/og.png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Youssef Hagag — Flutter Developer' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Youssef Hagag — Flutter Developer' },
      { name: 'twitter:description', content: 'Production Flutter apps with Clean Architecture and BLoC.' },
      { name: 'twitter:image', content: 'https://youssefhagag.is-a.dev/og.png' },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap' },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
})

function RootComponent() {
  return <RootDocument><Outlet /></RootDocument>
}
function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en" dir="ltr" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: `(function(){var p=location.pathname;var b=${JSON.stringify(basePath)};if(b&&p.indexOf(b+'/')===0)p=p.slice(b.length);var l=p.split('/')[1]==='ar'?'ar':'en';document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';document.documentElement.classList.toggle('arabic',l==='ar');try{var t=localStorage.getItem('portfolio-theme');var d=t?t==='dark':true;document.documentElement.classList.toggle('dark',d);document.documentElement.classList.toggle('light',!d)}catch(e){document.documentElement.classList.add('dark')}})();` }} />
      <HeadContent />
      <script id="person-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Person', name: 'Youssef Ali Hagag', alternateName: '7agag',
        jobTitle: 'Flutter Developer & Software Engineer',
        url: 'https://youssefhagag.is-a.dev/',
        image: 'https://youssefhagag.is-a.dev/og.png',
        address: { '@type': 'PostalAddress', addressLocality: 'Port Said', addressCountry: 'EG' },
        sameAs: ['https://github.com/7agag', 'https://linkedin.com/in/youssef-7agag'],
      }) }} />
    </head>
    <body>{children}<Scripts /></body>
  </html>
}
function NotFound() {
  return <main className="not-found"><span className="eyebrow">404 / ROUTE NOT FOUND</span><h1>This route isn't registered in my router.</h1><a className="button primary" href={`${import.meta.env.BASE_URL}en`}>Back home <span>↗</span></a></main>
}
