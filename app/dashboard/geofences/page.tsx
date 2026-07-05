'use client'

import { motion } from 'framer-motion'
import { MapPin, Plus } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'

const geofences = [
  { id: 1, name: 'Downtown Delhi', status: 'active', units: 12, color: 'orange' },
  { id: 2, name: 'Mumbai Central', status: 'active', units: 8, color: 'teal' },
  { id: 3, name: 'Bangalore Tech Park', status: 'inactive', units: 0, color: 'gray' },
  { id: 4, name: 'Chennai Port Area', status: 'active', units: 5, color: 'orange' },
]

export default function GeofencesPage() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      <motion.div variants={fadeInUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Geofences</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage emergency response zones</p>
        </div>
        <RgButton variant="default">
          <Plus className="w-4 h-4" />
          New Geofence
        </RgButton>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {geofences.map((gf, idx) => (
          <motion.div key={gf.id} variants={fadeInUp} transition={{ delay: idx * 0.1 }}>
            <RgCard glow={gf.color as any} interactive>
              <RgCardContent className="pt-4">
                <div className="flex items-start justify-between mb-3">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <RgBadge variant="default" size="sm" className="capitalize">
                    {gf.status}
                  </RgBadge>
                </div>
                <h3 className="font-semibold text-foreground mb-2">{gf.name}</h3>
                <p className="text-xs text-muted-foreground">{gf.units} active units</p>
              </RgCardContent>
            </RgCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
