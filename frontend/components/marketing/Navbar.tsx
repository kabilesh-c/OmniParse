'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-lg border-b border-border-color'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-2xl">
          <div className="w-8 h-8 bg-violet-primary rounded-lg" />
          <span className="text-text-primary">DocuSense</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-text-secondary hover:text-text-primary transition">
            Features
          </a>
          <a href="#how-it-works" className="text-text-secondary hover:text-text-primary transition">
            How It Works
          </a>
          <a href="#pricing" className="text-text-secondary hover:text-text-primary transition">
            Pricing
          </a>
          <a href="#" className="text-text-secondary hover:text-text-primary transition">
            Docs
          </a>
        </div>

        {/* CTA Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="md">
              Sign In
            </Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="md">
              Start Free →
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-border-color p-4 space-y-4">
          <a href="#features" className="block text-text-secondary hover:text-text-primary">
            Features
          </a>
          <a href="#how-it-works" className="block text-text-secondary hover:text-text-primary">
            How It Works
          </a>
          <a href="#pricing" className="block text-text-secondary hover:text-text-primary">
            Pricing
          </a>
          <div className="flex gap-2 pt-4 border-t">
            <Link href="/login" className="flex-1">
              <Button variant="ghost" size="md" className="w-full">
                Sign In
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button variant="primary" size="md" className="w-full">
                Start Free
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
