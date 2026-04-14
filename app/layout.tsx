import type { Metadata } from 'next'
import { ApiKeyProvider } from '@/components/ApiKeyProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'Visibly — Brand Visibility in ChatGPT',
  description: 'Measure and improve your brand visibility in ChatGPT',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-50 antialiased">
        <ApiKeyProvider>{children}</ApiKeyProvider>
      </body>
    </html>
  )
}
