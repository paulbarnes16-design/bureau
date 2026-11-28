import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from 'next/font/google'
import localFont from 'next/font/local'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import './globals.css'

const mamoth = localFont({
  src: '../fonts/Mamoth.otf',
  variable: '--font-mamoth',
  display: 'swap',
})

// Pangram Pangram fonts, licensed for web use
const monumentExtended = localFont({ src: '../fonts/PPMonumentExtended-Black.woff2', weight: '900', variable: '--font-title', display: 'swap' })
const monumentWide = localFont({ src: '../fonts/PPMonumentWide-Bold.woff2', weight: '700', variable: '--font-wide', display: 'swap' })
const monumentNarrow = localFont({ src: '../fonts/PPMonumentNarrow-Bold.woff2', weight: '700', variable: '--font-narrow', display: 'swap' })
const monumentNormal = localFont({
  src: [
    { path: '../fonts/PPMonumentNormal-Regular.woff2', weight: '400' },
    { path: '../fonts/PPMonumentNormal-Bold.woff2', weight: '700' },
  ],
  variable: '--font-ui',
  display: 'swap',
})
const fraktionMono = localFont({
  src: [
    { path: '../fonts/PPFraktionMono-Regular.woff2', weight: '400' },
    { path: '../fonts/PPFraktionMono-Bold.woff2', weight: '700' },
  ],
  variable: '--font-fraktion',
  display: 'swap',
})

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pangram-sans',
  display: 'swap',
})

const ibmPlexSansCondensed = IBM_Plex_Sans_Condensed({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-pangram-condensed',
  display: 'swap',
})


export const viewport: Viewport = { themeColor: '#F7F6F5' }

export const metadata: Metadata = {
  metadataBase: new URL('https://bureau.money'),
  title: 'Compound Interest Calculator | bureau.money',
  description:
    'Free compound interest calculator. Enter your starting balance, interest rate, and monthly contributions to see exactly how your savings or investments grow over time.',
  keywords: [
    'compound interest calculator',
    'compound interest calculator UK',
    'savings calculator',
    'investment growth calculator',
    'ISA calculator UK',
    'FIRE calculator',
  ],
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '96x96' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  authors: [{ name: 'Bureau' }],
  verification: {
    google: 'reSQj501BxtbXf1YmfQFjz8F-PAJ1BiS0KZiTeEkx6c',
  },
  openGraph: {
    title: 'Compound Interest Calculator | bureau.money',
    description:
      'Free compound interest calculator. See exactly how your savings and investments grow over time.',
    type: 'website',
    locale: 'en_GB',
    url: 'https://bureau.money',
    siteName: 'Bureau',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Compound Interest Calculator | bureau.money',
    description: 'Free compound interest calculator. See how your money grows over time.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en-GB"
      className={`${mamoth.variable} ${ibmPlexSans.variable} ${ibmPlexSansCondensed.variable} ${monumentWide.variable} ${monumentExtended.variable} ${monumentNarrow.variable} ${monumentNormal.variable} ${fraktionMono.variable}`}
    >
      <body className="font-sans antialiased">
        {children}
        <Analytics />
        <SpeedInsights />
        <Script id="posthog-init" strategy="afterInteractive">{`
          // Only track the live site, so local previews and test builds don't inflate the numbers
          if (location.hostname === 'bureau.money' || location.hostname === 'www.bureau.money') {
            !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+" (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing opt_in_capturing has_opted_out_capturing has_opted_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
            posthog.init('phc_yH3VMPxxmynWHeF6fZwNmCZLo42cUGcJBBcWUqDV22xx',{api_host:'https://us.i.posthog.com',cookieless_mode:'always',person_profiles:'never'});
          }
        `}</Script>
      </body>
    </html>
  )
}
