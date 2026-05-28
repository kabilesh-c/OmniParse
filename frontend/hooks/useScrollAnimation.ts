import { useState, useEffect, useRef, useCallback } from 'react'

interface UseInViewOptions {
  threshold?: number | number[]
  margin?: string
  once?: boolean
}

export const useInView = (
  ref: React.RefObject<Element>,
  options: UseInViewOptions = {}
) => {
  const [inView, setInView] = useState(false)
  const hasTriggered = useRef(false)

  useEffect(() => {
    if (!ref.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          hasTriggered.current = true
          if (options.once) {
            observer.unobserve(entry.target)
          }
        } else if (!options.once) {
          setInView(false)
        }
      },
      {
        threshold: options.threshold || 0.1,
        rootMargin: options.margin || '0px',
      }
    )

    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, options])

  return inView
}
