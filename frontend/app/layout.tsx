import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Como interagir — atalhos e acessibilidade',
  description:
    'Encontre atalhos de teclado contextualizados por aplicativo e sistema operacional.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
