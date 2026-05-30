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
      title: 'Upload Document',
      description: 'Drag and drop any PDF, DOCX, or scanned file into our secure portal.',
      icon: Cloud,
      color: 'from-blue-400 to-blue-500',
    },
    {
      number: '2',
      title: 'AI Processing',
      description: 'Our proprietary models instantly read, categorize, and extract key data.',
      icon: Cpu,
      color: 'from-indigo-400 to-indigo-500',
    },
    {
      number: '3',
      title: 'Get Fast Results',
      description: 'Receive structured, exportable data ready for your team\'s workflow.',
      icon: Sparkles,
      color: 'from-cyan-400 to-cyan-500',
    },
  ]

  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.15 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6 } },
  }

  return (
    <section ref={ref} id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden">
      {/* Decorative Blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-50 rounded-full blur-[100px] -z-10 mix-blend-multiply opacity-50 block"></div>

      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl md:text-[44px] font-bold text-slate-900 mb-6 tracking-tight">
            How it works
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            A seamless three-step process to turn your unstructured documents into actionable intelligence.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid md:grid-cols-3 gap-8 relative"
        >
          {/* Connector Line mapping across grid cards in lg view */}
          <div className="hidden md:block absolute top-[44px] left-[15%] right-[15%] h-[2px] bg-gradient-to-r from-blue-100 via-indigo-100 to-cyan-100 z-0"></div>

          {steps.map((step, index) => {
            const Icon = step.icon
            return (
               <motion.div key={index} variants={itemVariants} className="relative z-10">
                 <div className="flex flex-col items-center text-center group">
                    <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${step.color} shadow-lg shadow-slate-200/50 flex items-center justify-center text-white mb-8 border border-white/20 relative group-hover:scale-110 transition-transform duration-300`}>
                      <Icon size={36} strokeWidth={1.5} />
                      <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-slate-800 font-bold flex items-center justify-center shadow-sm border border-slate-100 text-sm">
                        {step.number}
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">{step.title}</h3>
                    <p className="text-slate-500 font-medium leading-relaxed max-w-xs">{step.description}</p>
                 </div>
               </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
