'use client'

import { motion } from 'framer-motion'
import { Users, Plus, Check } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'

const volunteers = [
  { id: 1, name: 'Rajesh Kumar', location: 'Delhi', trained: true, hours: 256 },
  { id: 2, name: 'Priya Singh', location: 'Mumbai', trained: true, hours: 189 },
  { id: 3, name: 'Amit Patel', location: 'Bangalore', trained: true, hours: 342 },
  { id: 4, name: 'Sarah Johnson', location: 'Hyderabad', trained: false, hours: 45 },
  { id: 5, name: 'Mohammed Ali', location: 'Chennai', trained: true, hours: 198 },
  { id: 6, name: 'Kavya Nair', location: 'Delhi', trained: true, hours: 267 },
]

export default function VolunteersPage() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      <motion.div variants={fadeInUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Volunteers</h1>
          <p className="text-sm text-muted-foreground mt-1">{volunteers.length} registered volunteers</p>
        </div>
        <RgButton variant="default">
          <Plus className="w-4 h-4" />
          Add Volunteer
        </RgButton>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {volunteers.map((volunteer, idx) => (
          <motion.div key={volunteer.id} variants={fadeInUp} transition={{ delay: idx * 0.05 }}>
            <RgCard glow="purple" interactive>
              <RgCardContent className="pt-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{volunteer.name}</h3>
                    <p className="text-xs text-muted-foreground">{volunteer.location}</p>
                  </div>
                  {volunteer.trained && (
                    <RgBadge variant="success" size="sm">
                      <Check className="w-3 h-3" />
                      Trained
                    </RgBadge>
                  )}
                </div>
                <div className="pt-3 border-t border-border/30">
                  <p className="text-xs text-muted-foreground mb-1">Service Hours</p>
                  <p className="text-lg font-bold text-secondary">{volunteer.hours}h</p>
                </div>
              </RgCardContent>
            </RgCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
