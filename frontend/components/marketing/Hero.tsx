'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Cloud, ArrowRight, Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

export const Hero: React.FC = () => {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

  return (
    <section className="min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-primary/5 via-transparent to-cyan-accent/5" />
        <svg className="absolute inset-0 opacity-[0.03]" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <motion.div
        className="max-w-4xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Badge */}
        <motion.div variants={itemVariants} className="flex justify-center mb-6">
          <Badge variant="violet" className="animate-pulse-subtle">
            <span className="text-lg">✦</span>
            Powered by AI + OCR
          </Badge>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={itemVariants}
          className="text-5xl sm:text-6xl lg:text-7xl font-bold text-center leading-tight mb-6"
        >
          Upload Documents,
          <br />
          <span className="bg-gradient-to-r from-violet-primary to-cyan-accent bg-clip-text text-transparent">
            Get Instant Intelligence
          </span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          variants={itemVariants}
          className="text-lg text-text-secondary text-center max-w-2xl mx-auto mb-8"
        >
          Upload any document (PDF, JPG, PNG), get structured data extracted in seconds using AI-powered
          OCR and LLM analysis. No technical knowledge required.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
          <Link href="/register">
            <Button variant="primary" size="lg" icon={<ArrowRight size={20} />}>
              Extract Now — Free
            </Button>
          </Link>
          <Button variant="ghost" size="lg" icon={<Play size={20} />}>
            Watch Demo
          </Button>
        </motion.div>

        {/* Helper Text */}
        <motion.p variants={itemVariants} className="text-center text-sm text-text-secondary">
          No credit card required · 100+ documents/month free
        </motion.p>
      </motion.div>

      {/* Visual - Upload Zone */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.6, duration: 0.6 }}
        className="mt-20 max-w-3xl mx-auto"
      >
        <div className="rounded-3xl overflow-hidden bg-gradient-to-b from-violet-primary/10 to-cyan-accent/5 p-0.5">
          <div className="bg-white rounded-3xl p-12">
            {/* Label */}
            <div className="text-center mb-8">
              <p className="text-sm font-bold tracking-widest text-violet-primary uppercase">
                Upload & Analyze Document
              </p>
            </div>

            {/* Dashed Border Zone */}
            <div className="border-2 border-dashed border-violet-primary/30 rounded-2xl p-12 text-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="flex justify-center mb-4"
              >
                <Cloud className="w-16 h-16 text-violet-primary opacity-60" />
              </motion.div>

              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Drop your documents here
              </h3>
              <p className="text-text-secondary mb-6">
                PDF, JPG, PNG — up to 10MB
              </p>

              <Link href="/register">
                <Button variant="primary">Browse Files</Button>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
