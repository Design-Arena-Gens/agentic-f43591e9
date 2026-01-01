import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Text Editor',
  description: 'A powerful web-based text editor',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
