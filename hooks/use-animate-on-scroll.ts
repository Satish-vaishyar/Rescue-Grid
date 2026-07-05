/**
 * useAnimateOnScroll
 * Triggers animations when elements enter the viewport
 */

import { useEffect, useRef } from 'react'

export function useAnimateOnScroll() {
  const ref = useRef<HTMLElement>(null)
  
  useEffect(() => {
    if (!ref.current) return
    
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )
    
    observer.observe(ref.current)
    
    return () => observer.disconnect()
  }, [])
  
  return ref
}
