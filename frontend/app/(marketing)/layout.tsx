import type { Metadata } from 'next'
import { Navbar } from '@/components/marketing/Navbar'
import { Footer } from '@/components/marketing/Footer'
import '../globals.css'

export const metadata: Metadata = {
  title: 'DocuSense - Document Intelligence Platform',
  description: 'Transform documents into structured intelligence with AI-powered OCR and LLM extraction.',
  openGraph: {
    title: 'DocuSense',
    description: 'Transform documents into structured intelligence',
    type: 'website',
  },
}

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}
