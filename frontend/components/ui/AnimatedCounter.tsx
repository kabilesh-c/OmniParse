'use client'

import { useState, useEffect, useRef } from 'react'
import { useInView } from '@/hooks/useScrollAnimation'

interface AnimatedCounterProps {
  target: number
  suffix?: string
  prefix?: string
  duration?: number
  decimals?: number
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  suffix = '',
  prefix = '',
  duration = 1500,
  decimals = 0,
}) => {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return

    let currentCount = 0
    const increment = target / (duration / 16)
    const interval = setInterval(() => {
      currentCount += increment
      if (currentCount >= target) {
        setCount(target)
        clearInterval(interval)
      } else {
        setCount(Math.floor(currentCount * Math.pow(10, decimals)) / Math.pow(10, decimals))
      }
    }, 16)

    return () => clearInterval(interval)
  }, [inView, target, duration, decimals])

  return (
    <span ref={ref}>
      {prefix}
      {count.toFixed(decimals)}
      {suffix}
    </span>
  )
}
