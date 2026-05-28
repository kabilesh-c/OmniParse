'use client'

import { motion } from 'framer-motion'
import { AnimatedCounter } from '@/components/ui/AnimatedCounter'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'

export const StatsStrip: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  return (
    <section
      ref={ref}
      className="w-full bg-gray-50 py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {/* Stat 1 */}
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6 }}
              className="text-5xl md:text-6xl font-bold text-violet-primary mb-2"
            >
              <AnimatedCounter target={99.2} suffix="%" decimals={1} />
            </motion.div>
            <p className="text-text-secondary font-medium">Extraction Accuracy</p>
          </div>

          {/* Divider */}
          <div className="hidden md:block h-20 border-r border-border-color mx-auto" />

          {/* Stat 2 */}
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl md:text-6xl font-bold text-cyan-accent mb-2"
            >
              <AnimatedCounter target={8} suffix="+" />
            </motion.div>
            <p className="text-text-secondary font-medium">Document Types</p>
          </div>

          {/* Divider */}
          <div className="hidden md:block h-20 border-r border-border-color mx-auto" />

          {/* Stat 3 */}
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl md:text-6xl font-bold text-violet-primary mb-2"
            >
              &lt;<AnimatedCounter target={5} />s
            </motion.div>
            <p className="text-text-secondary font-medium">Processing Time</p>
          </div>
        </div>
      </div>
    </section>
  )
}
