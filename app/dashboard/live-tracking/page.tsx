'use client'

import { motion } from 'framer-motion'
import { MapPin, Radio, Activity, AlertTriangle } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { GlobeScene } from '@/components/scenes/globe-scene'
import { ParticleField } from '@/components/scenes/particle-field'
import { staggerContainer, fadeInUp } from '@/lib/animations'

export default function LiveTrackingPage() {
  const activeUnits = [
    { id: 'FD-001', name: 'Fire Brigade Unit 1', location: 'Sector 12, Delhi', status: 'responding' },
    { id: 'AM-042', name: 'Ambulance 42', location: 'Hospital Road, Mumbai', status: 'on_scene' },
    { id: 'PD-156', name: 'Police Unit 156', location: 'Station HQ, Bangalore', status: 'available' },
  ]

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header */}
      <motion.div variants={fadeInUp}>
        <h1 className="text-2xl font-bold text-foreground">Live Tracking</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time unit locations and status</p>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Visualization */}
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          <RgCard glow="teal">
            <RgCardHeader>
              <RgCardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Coverage Map
              </RgCardTitle>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-4">
                {/* 3D Globe Visualization */}
                <GlobeScene />
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>

        {/* Active Units Sidebar */}
        <motion.div variants={fadeInUp}>
          <RgCard glow="orange">
            <RgCardHeader>
              <RgCardTitle className="flex items-center gap-2">
                <Radio className="w-5 h-5" />
                Active Units
              </RgCardTitle>
              <RgBadge variant="destructive" className="mt-2">
                {activeUnits.length} Active
              </RgBadge>
            </RgCardHeader>
            <RgCardContent className="space-y-3">
              {activeUnits.map((unit, idx) => (
                <motion.div
                  key={unit.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-3 rounded-lg bg-navy-900/50 border border-border/30 hover:border-orange/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-2.5 h-2.5 rounded-full bg-primary"
                    />
                    <p className="font-semibold text-sm text-foreground">{unit.id}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{unit.name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {unit.location}
                  </p>
                  <RgBadge variant="secondary" size="sm" className="mt-2 capitalize w-full justify-center">
                    {unit.status.replace('_', ' ')}
                  </RgBadge>
                </motion.div>
              ))}
            </RgCardContent>
          </RgCard>
        </motion.div>
      </div>

      {/* Particle Field Visualization */}
      <motion.div variants={fadeInUp}>
        <RgCard glow="purple">
          <RgCardHeader>
            <RgCardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Network Activity
            </RgCardTitle>
            <p className="text-xs text-muted-foreground mt-2">Real-time data flow and connections</p>
          </RgCardHeader>
          <RgCardContent>
            <ParticleField />
          </RgCardContent>
        </RgCard>
      </motion.div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Coverage', value: '95%', icon: MapPin },
          { label: 'Signal Strength', value: '94%', icon: Radio },
          { label: 'System Status', value: 'Optimal', icon: Activity },
        ].map((stat, idx) => {
          const Icon = stat.icon
          return (
            <motion.div key={stat.label} variants={fadeInUp} transition={{ delay: idx * 0.1 }}>
              <RgCard glow="teal">
                <RgCardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="w-5 h-5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </RgCardContent>
              </RgCard>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
