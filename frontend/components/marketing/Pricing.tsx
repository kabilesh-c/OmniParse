'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'
import { Check } from 'lucide-react'

export const Pricing: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  const plans = [
    {
      name: 'Starter',
      price: '0',
      subtitle: 'Perfect for testing the waters',
      features: [
        '100 documents/month',
        'Basic extraction',
        'JSON & CSV export',
        'Community support',
      ],
      highlighted: false,
    },
    {
      name: 'Pro',
      price: '99',
      subtitle: 'For teams and professionals',
      features: [
        'Unlimited documents',
        'All AI & NLP features',
        'PDF report export',
        'Priority processing',
        'Clause comparison mode',
        'Priority email support',
      ],
      highlighted: true,
      badge: 'Most Popular',
    },
    {
      name: 'Enterprise',
      price: '499',
      subtitle: 'For large organizations',
      features: [
        'Everything in Pro',
        'API access',
        'Custom AI models',
        'SLA guarantee',
        'Dedicated onboarding',
        'Custom integrations',
      ],
      highlighted: false,
    },
  ]

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section ref={ref} id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 relative overflow-hidden">
       {/* Decorative Background */}
       <div className="absolute top-0 right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-300/10 blur-[100px] mix-blend-multiply pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-[44px] font-bold text-slate-900 mb-6 tracking-tight">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">
            Start for free, upgrade when you need to process at scale.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid md:grid-cols-3 gap-8 items-center"
        >
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className={`rounded-3xl p-8 relative transition-all duration-300 hover:-translate-y-1 ${
                plan.highlighted
                  ? 'bg-slate-900 shadow-2xl md:scale-105 border border-slate-800'
                  : 'bg-white border border-slate-200 shadow-sm'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-blue-400 to-cyan-400 text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-wide shadow-sm">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className={plan.highlighted ? 'text-white' : 'text-slate-800'}>
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className={`text-sm mb-6 font-medium ${plan.highlighted ? 'text-slate-400' : 'text-slate-500'}`}>
                  {plan.subtitle}
                </p>

                <div className="mb-8 flex items-baseline gap-1">
                  <span className="text-5xl font-extrabold tracking-tight">${plan.price}</span>
                  {plan.price !== '0' && <span className={`font-medium ${plan.highlighted ? 'text-slate-400' : 'text-slate-500'}`}>/month</span>}
                </div>

                <Link href="/register" className="w-full block mb-8">
                  <button
                    className={`w-full py-3.5 px-6 rounded-full font-semibold transition-all flex items-center justify-center gap-2 ${
                       plan.highlighted
                        ? 'bg-blue-400 hover:bg-blue-500 text-white shadow-[0_4px_14px_0_rgba(59,130,246,0.39)]'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    Get Started
                  </button>
                </Link>

                <div className="space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <div className={`mt-1 p-0.5 rounded-full flex-shrink-0 ${plan.highlighted ? 'bg-slate-800 text-blue-400' : 'bg-slate-100 text-blue-500'}`}>
                         <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      </div>
                      <span className={`text-sm font-medium ${plan.highlighted ? 'text-slate-300' : 'text-slate-600'}`}>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
