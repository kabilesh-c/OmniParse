'use client'

import { motion } from 'framer-motion'
import { Cloud, Cpu, Sparkles, ArrowRight } from 'lucide-react'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'

export const HowItWorks: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  const steps = [
    {
      number: '1',
      title: 'Upload Any Document',
      description: 'PDF, JPG, PNG — scanned or digital, any quality',
      icon: Cloud,
      color: 'bg-violet-primary',
      delay: 0,
    },
    {
      number: '2',
      title: 'AI Pipeline Runs',
      description: 'Preprocessing → Dual OCR → LLM extraction in under 5 seconds',
      icon: Cpu,
      color: 'bg-cyan-accent',
      delay: 0.1,
    },
    {
      number: '3',
      title: 'Get Structured Data',
      description: 'Clean JSON output with confidence scores per field',
      icon: Sparkles,
      color: 'bg-gradient-to-br from-violet-primary to-cyan-accent',
      delay: 0.2,
    },
  ]

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15,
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
    <section ref={ref} id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">
            From Upload to Intelligence in 3 Steps
          </h2>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Our AI-powered pipeline processes your documents with precision and speed
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid md:grid-cols-3 gap-8 relative"
        >
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="relative"
              >
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-16 -right-4 w-8 h-0.5 bg-gradient-to-r from-violet-primary to-cyan-accent" />
                )}

                {/* Card */}
                <div className="bg-white border border-border-color rounded-xl p-8 hover:shadow-lg transition-shadow">
                  {/* Icon */}
                  <div className={`${step.color} w-16 h-16 rounded-xl flex items-center justify-center mb-6 text-white`}>
                    <Icon size={32} />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-text-primary mb-2">
                    {step.title}
                  </h3>
                  <p className="text-text-secondary">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
