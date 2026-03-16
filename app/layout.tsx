'use client'

import './globals.css'
import { useSettings } from '@/lib/store'
import { useEffect } from 'react'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme } = useSettings()

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark', 'sepia', 'light')
    if (theme === 'dark') root.classList.add('dark')
    else if (theme === 'sepia') root.classList.add('sepia')
  }, [theme])

  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <title>NovaWriter — Escribe tu historia</title>
        <meta name="description" content="Aplicación de escritura profesional para autores" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
