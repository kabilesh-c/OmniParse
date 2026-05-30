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
      className="w-full bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
          
          <div className="absolute inset-0 flex justify-evenly pointer-events-none hidden md:flex">
             <div className="w-px h-full bg-slate-200" />
             <div className="w-px h-full bg-slate-200" />
          </div>

          {/* Stat 1 */}
          <div className="text-center relative bg-white md:bg-transparent rounded-2xl md:rounded-none p-6 md:p-0 shadow-sm md:shadow-none border border-slate-100 md:border-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6 }}
              className="text-5xl md:text-6xl font-bold text-slate-800 mb-2 tracking-tight"
            >
              <AnimatedCounter target={99.8} suffix="%" decimals={1} />
            </motion.div>
            <p className="text-slate-500 font-semibold uppercase tracking-wider text-sm">Extraction Accuracy</p>
          </div>

          {/* Stat 2 */}
          <div className="text-center relative bg-white md:bg-transparent rounded-2xl md:rounded-none p-6 md:p-0 shadow-sm md:shadow-none border border-slate-100 md:border-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl md:text-6xl font-bold text-slate-800 mb-2 tracking-tight"
            >
              <AnimatedCounter target={50} suffix="k+" />
            </motion.div>
            <p className="text-slate-500 font-semibold uppercase tracking-wider text-sm">Documents Processed</p>
          </div>

          {/* Stat 3 */}
          <div className="text-center relative bg-white md:bg-transparent rounded-2xl md:rounded-none p-6 md:p-0 shadow-sm md:shadow-none border border-slate-100 md:border-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-5xl md:text-6xl font-bold text-slate-800 mb-2 tracking-tight"
            >
              <AnimatedCounter target={10} suffix="x" />
            </motion.div>
            <p className="text-slate-500 font-semibold uppercase tracking-wider text-sm">Faster Workflow</p>
          </div>
        </div>
      </div>
    </section>
  )
}
