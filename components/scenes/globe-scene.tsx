'use client'

import { useEffect, useRef } from 'react'

export function GlobeScene() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Canvas setup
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

    // Animation variables
    let rotation = 0
    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      life: number
      maxLife: number
    }> = []

    // Draw globe
    function drawGlobe() {
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = Math.min(canvas.width, canvas.height) / 3

      // Background
      ctx.fillStyle = 'rgba(15, 18, 25, 0.5)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Grid lines
      ctx.strokeStyle = 'rgba(255, 107, 53, 0.1)'
      ctx.lineWidth = 0.5
      for (let i = -90; i <= 90; i += 30) {
        const y = centerY + (i / 90) * radius
        ctx.beginPath()
        ctx.moveTo(centerX - radius, y)
        ctx.lineTo(centerX + radius, y)
        ctx.stroke()
      }

      // Vertical grid
      for (let i = 0; i < 360; i += 45) {
        const rad = (i * Math.PI) / 180
        const x1 = centerX + Math.cos(rad) * radius
        const y1 = centerY + Math.sin(rad) * radius * 0.5
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(x1, y1)
        ctx.stroke()
      }

      // Globe outline
      ctx.strokeStyle = 'rgba(255, 107, 53, 0.5)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.ellipse(centerX, centerY, radius, radius * 0.5, 0, 0, Math.PI * 2)
      ctx.stroke()

      // Major cities as glowing points
      const cities = [
        { name: 'Delhi', x: 28.6139, y: 77.209, emergency: 2 },
        { name: 'Mumbai', x: 19.076, y: 72.8776, emergency: 1 },
        { name: 'Bangalore', x: 12.9716, y: 77.5946, emergency: 0 },
        { name: 'Chennai', x: 13.0827, y: 80.2707, emergency: 1 },
      ]

      cities.forEach(city => {
        const x = centerX + ((city.y - 70) / 30) * radius
        const y = centerY - ((city.x - 15) / 45) * radius * 0.5

        // Glow
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 15)
        gradient.addColorStop(0, 'rgba(255, 107, 53, 0.5)')
        gradient.addColorStop(1, 'rgba(255, 107, 53, 0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(x, y, 15, 0, Math.PI * 2)
        ctx.fill()

        // Point color based on emergency
        const color =
          city.emergency === 2 ? '#e63946' : city.emergency === 1 ? '#ff6b35' : '#00d4ff'
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, 5, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // Draw particles
    function updateParticles() {
      particles.forEach((p, idx) => {
        p.x += p.vx
        p.y += p.vy
        p.life -= 1

        if (p.life <= 0) {
          particles.splice(idx, 1)
          return
        }

        const alpha = p.life / p.maxLife
        ctx.fillStyle = `rgba(0, 212, 255, ${alpha * 0.8})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // Create new particles occasionally
    function maybeCreateParticle() {
      if (Math.random() > 0.95) {
        const centerX = canvas.width / 2
        const centerY = canvas.height / 2
        const angle = Math.random() * Math.PI * 2
        const speed = 0.5 + Math.random() * 1
        particles.push({
          x: centerX,
          y: centerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 100,
          maxLife: 100,
        })
      }
    }

    // Main animation loop
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Rotate globe slightly
      rotation += 0.001

      drawGlobe()
      maybeCreateParticle()
      updateParticles()

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', updateSize)
      if (containerRef.current) {
        containerRef.current.removeChild(canvas)
      }
    }
  }, [])

  return <div ref={containerRef} className="w-full h-64 rounded-lg overflow-hidden" />
}
