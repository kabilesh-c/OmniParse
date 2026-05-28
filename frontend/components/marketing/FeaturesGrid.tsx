'use client'

import { motion } from 'framer-motion'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'
import {
  Zap,
  BarChart3,
  Eye,
  Lightbulb,
  Files,
  Download,
} from 'lucide-react'

export const FeaturesGrid: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  const features = [
    {
      icon: Zap,
      title: 'Dual OCR Engines',
      description: 'Two engines run in parallel, best output wins',
      color: 'text-violet-primary',
    },
    {
      icon: BarChart3,
      title: 'Confidence Scoring',
      description: 'Per-field accuracy scores, color-coded',
      color: 'text-cyan-accent',
    },
    {
      icon: Eye,
      title: 'Visual Heatmap',
      description: 'See exactly where data was found on document',
      color: 'text-violet-primary',
    },
    {
      icon: Lightbulb,
      title: 'AI Correction',
      description: 'LLM suggests fixes for low-confidence fields',
      color: 'text-cyan-accent',
    },
    {
      icon: Files,
      title: 'Multi-page PDFs',
      description: 'Page-by-page extraction, merged output',
      color: 'text-violet-primary',
    },
    {
      icon: Download,
      title: 'Export Suite',
      description: 'Download as JSON, CSV, or formatted PDF report',
      color: 'text-cyan-accent',
    },
  ]

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section ref={ref} id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">
            Powerful Features for Every Team
          </h2>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Everything you need to extract, analyze, and export document data with confidence
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="bg-white border border-border-color rounded-xl p-6 hover:-translate-y-1 hover:shadow-lg hover:border-violet-primary/30 transition-all duration-200 cursor-pointer group"
              >
                {/* Icon */}
                <div className="mb-4">
                  <Icon className={`w-10 h-10 ${feature.color}`} />
                </div>

                {/* Title & Description */}
                <h3 className="text-lg font-bold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary text-sm mb-4">
                  {feature.description}
                </p>

                {/* Learn More */}
                <a
                  href="#"
                  className="text-violet-primary text-sm font-medium hover:gap-2 inline-flex items-center gap-1 transition-all group-hover:underline"
                >
                  Learn more
                  <span>→</span>
                </a>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
