'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  ax: number
  ay: number
  life: number
  maxLife: number
  radius: number
  color: string
}

export function ParticleField() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const canvas = document.createElement('canvas')
    containerRef.current.appendChild(canvas)
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Responsive canvas
    const updateSize = () => {
      canvas.width = containerRef.current?.clientWidth || 400
      canvas.height = containerRef.current?.clientHeight || 300
    }
    updateSize()
    window.addEventListener('resize', updateSize)

    const particles: Particle[] = []
    const colors = ['#ff6b35', '#00d4ff', '#6b5aff', '#26d07c']

    // Create initial particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        ax: (Math.random() - 0.5) * 0.1,
        ay: (Math.random() - 0.5) * 0.1,
        life: Math.random() * 100 + 50,
        maxLife: 150,
        radius: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      })
    }

    // Track mouse position
    let mouseX = canvas.width / 2
    let mouseY = canvas.height / 2

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top
    })

    function animate() {
      // Clear with fade effect
      ctx.fillStyle = 'rgba(15, 18, 25, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Update and draw particles
      particles.forEach((p, idx) => {
        // Apply acceleration
        p.vx += p.ax
        p.vy += p.ay

        // Move particle
        p.x += p.vx
        p.y += p.vy

        // Wrap around edges
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        // Life decay
        p.life -= 1

        if (p.life <= 0) {
          particles.splice(idx, 1)
          // Create new particle
          particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            ax: (Math.random() - 0.5) * 0.1,
            ay: (Math.random() - 0.5) * 0.1,
            life: 100,
            maxLife: 150,
            radius: Math.random() * 2 + 1,
            color: colors[Math.floor(Math.random() * colors.length)],
          })
        }

        // Distance to mouse
        const dx = mouseX - p.x
        const dy = mouseY - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < 150) {
          // Attract to mouse
          p.ax += (dx / dist) * 0.02
          p.ay += (dy / dist) * 0.02
        }

        const alpha = p.life / p.maxLife
        ctx.fillStyle = `${p.color}${Math.floor(alpha * 255)
          .toString(16)
          .padStart(2, '0')}`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()

        // Draw connections between nearby particles
        if (Math.random() > 0.95) {
          particles.forEach((other) => {
            const cdx = other.x - p.x
            const cdy = other.y - p.y
            const cdist = Math.sqrt(cdx * cdx + cdy * cdy)

            if (cdist < 100) {
              ctx.strokeStyle = `${p.color}${Math.floor((alpha * (100 - cdist)) / 100 * 50)
                .toString(16)
                .padStart(2, '0')}`
              ctx.lineWidth = 0.5
              ctx.beginPath()
              ctx.moveTo(p.x, p.y)
              ctx.lineTo(other.x, other.y)
              ctx.stroke()
            }
          })
        }
      })

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', updateSize)
      canvas.removeEventListener('mousemove', () => {})
      if (containerRef.current) {
        containerRef.current.removeChild(canvas)
      }
    }
  }, [])

  return <div ref={containerRef} className="w-full h-64 rounded-lg overflow-hidden bg-navy-950" />
}
