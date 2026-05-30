'use client'

import { motion } from 'framer-motion'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'

export const FeaturesGrid: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.1 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  }

  return (
    <section ref={ref} id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden relative">
      {/* Decorative background circle */}
      <div className="absolute top-[20%] left-[-20%] w-[800px] h-[800px] rounded-full bg-slate-50 opacity-50 blur-[80px] mix-blend-multiply pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-[44px] font-bold text-slate-900 mb-6 tracking-tight">
            Powerful AI features for every team
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
            From OCR to advanced clause detection, our platform handles the complexity so you can focus on what matters.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid md:grid-cols-2 gap-8"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between group hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8 h-[200px] flex items-center justify-center relative overflow-hidden">
               {/* Mockup Visualization for OCR */}
               <div className="w-full flex items-center justify-center gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center shadow-sm w-32">
                     <span className="block text-2xl font-bold text-slate-800">99.8%</span>
                     <span className="text-[10px] uppercase text-slate-400 font-semibold mt-1 block">Success Rate</span>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center shadow-sm w-32">
                     <span className="block text-2xl font-bold text-slate-800">180+</span>
                     <span className="text-[10px] uppercase text-slate-400 font-semibold mt-1 block">Docs Processed</span>
                  </div>
               </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">OCR+Parsing</h3>
              <p className="text-slate-500 font-medium">Extract text and structure from any document format with 99.8% accuracy.</p>
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between group hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 mb-8 h-[200px] shadow-sm relative overflow-hidden flex flex-col gap-3">
               {/* Mockup for Clause Detection */}
               <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100 flex gap-3 text-sm items-start">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">✨</div>
                  <div>
                    <span className="font-semibold text-slate-800 block">Smart analysis</span>
                    <span className="text-slate-500 text-xs">Intelligent parsing of complex legal documents</span>
                  </div>
               </div>
               <div className="bg-emerald-50/50 rounded-lg p-3 border border-emerald-100 flex gap-3 text-sm items-start shadow-sm ml-4">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">⚡</div>
                  <div>
                    <span className="font-semibold text-slate-800 block">Instant results</span>
                    <span className="text-slate-500 text-xs">Get clause identification in seconds</span>
                  </div>
               </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Clause Detection</h3>
              <p className="text-slate-500 font-medium">AI-powered identification of key contract clauses and legal terms.</p>
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between group hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 mb-8 h-[200px] shadow-sm flex items-center justify-center">
              {/* Collaboration Mockup */}
              <div className="w-full max-w-[200px] space-y-3">
                 <div className="flex -space-x-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-white"></div>
                    <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white"></div>
                    <div className="w-10 h-10 rounded-full bg-violet-100 border-2 border-white"></div>
                 </div>
                 <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 shadow-sm text-center font-medium text-slate-600 text-sm">
                    Team Sync & Comments
                 </div>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Collaboration</h3>
              <p className="text-slate-500 font-medium">Real-time team collaboration with comments and visual annotations.</p>
            </div>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={itemVariants} className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between group hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all">
            <div className="bg-white rounded-2xl p-6 border border-slate-100 mb-8 h-[200px] shadow-sm flex flex-col items-center justify-center gap-4">
              <div className="flex gap-2">
                 <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-100 to-cyan-100 flex items-center justify-center">
                   <div className="w-6 h-6 border-4 border-t-blue-500 border-blue-200 rounded-full animate-spin"></div>
                 </div>
              </div>
              <div className="text-center">
                 <div className="h-2 w-32 bg-slate-100 rounded-full mx-auto mb-2"></div>
                 <div className="h-2 w-24 bg-slate-100 rounded-full mx-auto"></div>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Summary & Risk Score</h3>
              <p className="text-slate-500 font-medium">Intelligent document summaries with automated risk assessment.</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
