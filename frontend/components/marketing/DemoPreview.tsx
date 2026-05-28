'use client'

import { motion } from 'framer-motion'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'

export const DemoPreview: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  const fields = [
    { label: 'Name', value: 'Rahul Sharma', confidence: 97 },
    { label: 'Institution', value: 'IIT Madras', confidence: 94 },
    { label: 'Degree', value: 'B.Tech', confidence: 99 },
    { label: 'CGPA', value: '8.7 / 10', confidence: 91 },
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
    hidden: { opacity: 0, x: 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section ref={ref} className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">
            See It In Action
          </h2>
          <p className="text-lg text-text-secondary">
            Watch documents transform into structured data in real-time
          </p>
        </motion.div>

        {/* Demo Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 md:p-12"
        >
          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            {/* Left - Upload */}
            <div>
              <p className="text-white/60 text-sm font-semibold mb-4 uppercase">Upload</p>
              <div className="bg-white/10 border border-white/20 rounded-lg p-6 backdrop-blur">
                <div className="bg-white/5 border border-dashed border-white/30 rounded p-8 text-center">
                  <div className="text-white/40 mb-3">📄</div>
                  <p className="text-white/70 text-sm">marksheet.pdf</p>
                </div>
              </div>
            </div>

            {/* Right - Results */}
            <div>
              <p className="text-white/60 text-sm font-semibold mb-4 uppercase">Extracted Results</p>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate={inView ? 'visible' : 'hidden'}
                className="space-y-3"
              >
                {fields.map((field, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className="bg-white/5 border border-white/20 rounded-lg p-4 backdrop-blur"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-white/70 text-sm font-medium">{field.label}</p>
                      <span className="text-cyan-accent font-bold">{field.confidence}%</span>
                    </div>
                    <p className="text-white font-medium mb-2">{field.value}</p>
                    <div className="w-full bg-white/10 rounded-full h-1 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={inView ? { width: `${field.confidence}%` } : {}}
                        transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                        className="h-full bg-gradient-to-r from-cyan-accent to-violet-primary"
                      />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
