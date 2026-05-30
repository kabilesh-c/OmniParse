'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Cloud, ArrowRight } from 'lucide-react'

export const Hero: React.FC = () => {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 15 },
    visible: {
      opacity: 1, scale: 1, y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    },
  }

  return (
    <section className="min-h-screen pt-36 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-slate-50 flex flex-col items-center">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-400/20 blur-[120px] mix-blend-multiply pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[400px] h-[400px] rounded-full bg-cyan-400/20 blur-[100px] mix-blend-multiply pointer-events-none" />

      <motion.div
        className="max-w-4xl mx-auto w-full flex flex-col items-center relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Headline */}
        <motion.h1
          variants={itemVariants}
          className="text-5xl md:text-6xl lg:text-7xl font-bold text-center leading-tight mb-6 text-slate-900 tracking-tight"
        >
          Upload documents get
          <br />
          instant insights
        </motion.h1>

        {/* Subtext */}
        <motion.p
          variants={itemVariants}
          className="text-lg md:text-xl text-slate-500 text-center max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
        >
          Find key clauses, extract data, and collaborate effortlessly. Workflow with enterprise-grade AI that understands context and delivers.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link href="/register">
            <button className="bg-slate-900 text-white rounded-full px-8 py-3.5 font-medium hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:-translate-y-0.5">
              Start Free Trial →
            </button>
          </Link>
          <button className="bg-white text-slate-700 border border-slate-200 rounded-full px-8 py-3.5 font-medium hover:bg-slate-50 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 shadow-sm">
            Book A Demo →
          </button>
        </motion.div>
      </motion.div>

      {/* Visual - Premium Upload Component */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.4, duration: 0.6 }}
        className="max-w-4xl w-full mx-auto relative z-10"
      >
        {/* Outer stylized container (like an envelope/folder) */}
        <div className="relative pt-4 px-4 pb-0 bg-blue-400 rounded-t-[32px] overflow-hidden shadow-2xl shadow-blue-500/20">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-400 to-blue-500" />
          
          <div className="relative z-10 text-center py-4 rounded-t-[24px]">
            <span className="text-white/90 text-sm font-bold tracking-widest uppercase">
              UPLOAD & ORGANIZE DOCUMENT
            </span>
          </div>

          {/* Inner white board */}
          <div className="relative z-10 bg-slate-50 rounded-t-[24px] p-8 md:p-16 border-t border-x border-white/50 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] flex flex-col items-center min-h-[300px]">
            
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-100 mb-6"
            >
              <Cloud className="w-8 h-8 text-slate-700" />
            </motion.div>

            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              Drop your documents here
            </h3>
            <p className="text-slate-500 font-medium mb-8">
              PDF, DOCX, TXT up to 50MB
            </p>

            <Link href="/register">
              <button className="bg-blue-400 hover:bg-blue-500 text-white rounded-full px-8 py-3 font-semibold shadow-md shadow-blue-400/30 transition-all hover:shadow-lg hover:-translate-y-0.5">
                Browse Files
              </button>
            </Link>

          </div>
        </div>
      </motion.div>
    </section>
  )
}
}
