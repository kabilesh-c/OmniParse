'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useInView } from '@/hooks/useScrollAnimation'
import { useRef } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export const Pricing: React.FC = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  const plans = [
    {
      name: 'Starter',
      price: '0',
      subtitle: 'Perfect for individual use',
      features: [
        '100 documents/month',
        'Basic extraction',
        'JSON export',
        'Email support',
      ],
      highlighted: false,
    },
    {
      name: 'Pro',
      price: '99',
      subtitle: 'For teams and professionals',
      features: [
        'Unlimited documents',
        'All WOW features',
        'PDF report export',
        'Priority processing',
        'Comparison mode',
        'Priority support',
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
        'Custom models',
        'SLA guarantee',
        'Dedicated support',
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
    hidden: { opacity: 0, scale: 0.96 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section ref={ref} id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-text-secondary">
            Choose the plan that fits your needs
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid md:grid-cols-3 gap-8 lg:gap-6"
        >
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className={`rounded-2xl p-8 relative transition-transform ${
                plan.highlighted
                  ? 'bg-gradient-to-br from-violet-primary to-cyan-accent md:scale-105'
                  : 'bg-white border border-border-color'
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-violet-primary text-white px-4 py-1 rounded-full text-sm font-semibold">
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Content */}
              <div className={plan.highlighted ? 'text-white' : ''}>
                {/* Title */}
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className={`text-sm mb-6 ${plan.highlighted ? 'text-white/80' : 'text-text-secondary'}`}>
                  {plan.subtitle}
                </p>

                {/* Price */}
                <div className="mb-8">
                  <span className="text-5xl font-bold">${plan.price}</span>
                  {plan.price !== '0' && <span className={plan.highlighted ? 'text-white/80' : 'text-text-secondary'}>/month</span>}
                </div>

                {/* CTA Button */}
                <Link href="/register" className="w-full block mb-8">
                  <Button
                    variant={plan.highlighted ? 'secondary' : 'primary'}
                    size="lg"
                    className="w-full"
                  >
                    Get Started
                  </Button>
                </Link>

                {/* Features */}
                <div className="space-y-4">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                        plan.highlighted ? 'text-white' : 'text-violet-primary'
                      }`} />
                      <span className="text-sm">{feature}</span>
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
