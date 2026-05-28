import type { Metadata } from 'next'
import '../../globals.css'

export const metadata: Metadata = {
  title: 'Dashboard | DocuSense',
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
