import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
  title: 'Sign In | DocuSense',
  description: 'Sign in to your DocuSense account',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-purple-50 via-white to-cyan-50">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-40 left-20 w-72 h-72 bg-violet-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" />
            <div className="absolute top-40 right-20 w-72 h-72 bg-cyan-accent/20 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float animation-delay-2000" />
          </div>

          <div className="w-full max-w-md">
            <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl shadow-lg p-8">
              {children}
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
