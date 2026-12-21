import type { Metadata } from 'next'
import {
  Atkinson_Hyperlegible,
  Hubot_Sans,
  JetBrains_Mono,
} from 'next/font/google'
import './globals.css'

const hubotSans = Hubot_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-hubot',
  display: 'swap',
})

const atkinson = Atkinson_Hyperlegible({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-atkinson',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'KalaTugas',
    template: '%s · KalaTugas',
  },
  description:
    'KalaTugas — aplikasi pencatatan tugas kuliah modern dengan papan tugas, kalender tenggat, dan statistik produktivitas.',
}

const themeScript = `(function(){try{var k='kalatugas-theme';var s=localStorage.getItem(k);var m=window.matchMedia('(prefers-color-scheme: dark)').matches;var d=s==='dark'||(!s&&m);var e=document.documentElement;e.classList.toggle('dark',d);e.style.colorScheme=d?'dark':'light';}catch(e){}})();`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${hubotSans.variable} ${atkinson.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-body">{children}</body>
    </html>
  )
}
