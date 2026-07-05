'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, MapPin, Radio, Battery } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgInput } from '@/components/ui/rg-input'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'
import { UNIT_STATUS_COLORS } from '@/lib/constants'

const unitsList = [
  {
    id: 'FD-001',
    name: 'Fire Brigade Unit 1',
    type: 'Fire Engine',
    status: 'responding',
    location: 'Sector 12, Delhi',
    battery: 95,
    signal: 85,
    crew: 5,
    coordinates: '28.5900, 77.2400',
  },
  {
    id: 'AM-042',
    name: 'Ambulance 42',
    type: 'Ambulance',
    status: 'on_scene',
    location: 'Hospital Road, Mumbai',
    battery: 60,
    signal: 95,
    crew: 2,
    coordinates: '19.0800, 72.8800',
  },
  {
    id: 'PD-156',
    name: 'Police Unit 156',
    type: 'Police Vehicle',
    status: 'available',
    location: 'Station HQ, Bangalore',
    battery: 100,
    signal: 75,
    crew: 3,
    coordinates: '12.9700, 77.6000',
  },
  {
    id: 'RS-089',
    name: 'Rescue Squad 89',
    type: 'Rescue Vehicle',
    status: 'available',
    location: 'Substation 5, Hyderabad',
    battery: 88,
    signal: 90,
    crew: 6,
    coordinates: '17.3900, 78.4800',
  },
  {
    id: 'WR-023',
    name: 'Water Rescue 23',
    type: 'Rescue Boat',
    status: 'unavailable',
    location: 'Dock Station, Chennai',
    battery: 30,
    signal: 40,
    crew: 4,
    coordinates: '13.0800, 80.2700',
  },
]

export default function UnitsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)

  const filteredUnits = unitsList.filter(unit => {
    const matchesSearch =
      unit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      unit.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      unit.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = !selectedStatus || unit.status === selectedStatus

    return matchesSearch && matchesStatus
  })

  const statuses = ['available', 'responding', 'on_scene', 'unavailable']

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header */}
      <motion.div variants={fadeInUp} className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Units</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredUnits.length} unit{filteredUnits.length !== 1 ? 's' : ''} found
            </p>
          </div>
          <RgButton variant="default" className="w-full md:w-auto">
            <Radio className="w-4 h-4" />
            Dispatch Unit
          </RgButton>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <RgInput
              placeholder="Search by ID, name or location..."
              icon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              glow="teal"
            />
          </div>
          <RgButton variant="outline" size="lg" className="w-full sm:w-auto">
            <Filter className="w-4 h-4" />
            Filters
          </RgButton>
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap gap-2">
          <RgBadge
            variant={!selectedStatus ? 'default' : 'outline'}
            onClick={() => setSelectedStatus(null)}
            className="cursor-pointer"
          >
            All Units ({unitsList.length})
          </RgBadge>
          {statuses.map(status => {
            const count = unitsList.filter(u => u.status === status).length
            return (
              <RgBadge
                key={status}
                variant={selectedStatus === status ? 'default' : 'outline'}
                onClick={() => setSelectedStatus(selectedStatus === status ? null : status)}
                className="cursor-pointer capitalize"
              >
                {status.replace('_', ' ')} ({count})
              </RgBadge>
            )
          })}
        </div>
      </motion.div>

      {/* Units Grid */}
      <motion.div variants={fadeInUp} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUnits.map((unit, idx) => (
          <motion.div
            key={unit.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <RgCard glow="teal" interactive hover>
              <RgCardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <RgCardTitle className="text-base">{unit.id}</RgCardTitle>
                      <div
                        className="w-2 h-2 rounded-full animate-pulse"
                        style={{ backgroundColor: UNIT_STATUS_COLORS[unit.status as keyof typeof UNIT_STATUS_COLORS] }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{unit.name}</p>
                  </div>
                  <RgBadge
                    variant="secondary"
                    size="sm"
                    animated={unit.status === 'responding'}
                    className="capitalize"
                  >
                    {unit.status.replace('_', ' ')}
                  </RgBadge>
                </div>
              </RgCardHeader>

              <RgCardContent className="space-y-3">
                {/* Type */}
                <div className="text-xs">
                  <p className="text-muted-foreground mb-1">Type</p>
                  <p className="font-medium text-foreground">{unit.type}</p>
                </div>

                {/* Location */}
                <div className="text-xs">
                  <div className="flex items-center gap-1 text-muted-foreground mb-1">
                    <MapPin className="w-3 h-3" />
                    Location
                  </div>
                  <p className="font-medium text-foreground">{unit.location}</p>
                </div>

                {/* Battery & Signal */}
                <div className="space-y-2">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Battery className="w-3 h-3" />
                        Battery
                      </div>
                      <span className="text-xs font-semibold text-foreground">{unit.battery}%</span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-navy-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${unit.battery}%` }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className={`h-full ${
                          unit.battery > 50
                            ? 'bg-green'
                            : unit.battery > 20
                              ? 'bg-yellow-400'
                              : 'bg-red'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Radio className="w-3 h-3" />
                        Signal
                      </div>
                      <span className="text-xs font-semibold text-foreground">{unit.signal}%</span>
                    </div>
                    <div className="w-full h-1 rounded-full bg-navy-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${unit.signal}%` }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="h-full bg-secondary"
                      />
                    </div>
                  </div>
                </div>

                {/* Crew */}
                <div className="flex items-center justify-between pt-2 border-t border-border/30">
                  <span className="text-xs text-muted-foreground">Crew Members</span>
                  <span className="text-sm font-semibold text-foreground">{unit.crew}</span>
                </div>

                {/* Action Button */}
                <RgButton variant="glow" size="sm" className="w-full">
                  Track Location
                </RgButton>
              </RgCardContent>
            </RgCard>
          </motion.div>
        ))}
      </motion.div>

      {filteredUnits.length === 0 && (
        <motion.div variants={fadeInUp} className="text-center py-12">
          <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No units found</p>
        </motion.div>
      )}
    </motion.div>
  )
}
