'use client'

import { motion } from 'framer-motion'
import { Hospital, Plus, Bed, Users } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'

const hospitals = [
  { id: 1, name: 'Apollo Hospital Delhi', beds: 156, available: 34, capacity: 92 },
  { id: 2, name: 'Max Healthcare Mumbai', beds: 203, available: 28, capacity: 86 },
  { id: 3, name: 'Fortis Bangalore', beds: 178, available: 45, capacity: 75 },
  { id: 4, name: 'AIIMS Chennai', beds: 267, available: 12, capacity: 95 },
]

export default function HospitalsPage() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      <motion.div variants={fadeInUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Hospitals</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time hospital bed availability</p>
        </div>
        <RgButton variant="default">
          <Plus className="w-4 h-4" />
          Add Hospital
        </RgButton>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hospitals.map((hospital, idx) => (
          <motion.div key={hospital.id} variants={fadeInUp} transition={{ delay: idx * 0.1 }}>
            <RgCard glow="teal" interactive>
              <RgCardHeader>
                <RgCardTitle className="flex items-center gap-2">
                  <Hospital className="w-5 h-5" />
                  {hospital.name}
                </RgCardTitle>
              </RgCardHeader>
              <RgCardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                      <Bed className="w-3 h-3" /> Available
                    </p>
                    <p className="text-2xl font-bold text-secondary">{hospital.available}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                      <Users className="w-3 h-3" /> Total Beds
                    </p>
                    <p className="text-2xl font-bold text-foreground">{hospital.beds}</p>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Capacity</span>
                    <RgBadge variant="default" size="sm">{hospital.capacity}%</RgBadge>
                  </div>
                  <div className="w-full h-2 rounded-full bg-navy-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${hospital.capacity}%` }}
                      transition={{ delay: 0.3, duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-secondary to-teal"
                    />
                  </div>
                </div>
              </RgCardContent>
            </RgCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
