'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Plus, Filter, MapPin, Clock, AlertTriangle } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgInput } from '@/components/ui/rg-input'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'
import { INCIDENT_TYPES } from '@/lib/constants'

const incidentsList = [
  {
    id: 1,
    type: 'fire',
    title: 'Residential Fire',
    location: 'New Delhi, DL',
    time: '2 mins ago',
    units: 5,
    severity: 'critical',
    coordinates: '28.6139, 77.2090',
  },
  {
    id: 2,
    type: 'medical',
    title: 'Medical Emergency',
    location: 'Mumbai, MH',
    time: '15 mins ago',
    units: 3,
    severity: 'high',
    coordinates: '19.0760, 72.8777',
  },
  {
    id: 3,
    type: 'accident',
    title: 'Road Accident',
    location: 'Bangalore, KA',
    time: '32 mins ago',
    units: 4,
    severity: 'medium',
    coordinates: '12.9716, 77.5946',
  },
  {
    id: 4,
    type: 'crime',
    title: 'Robbery Report',
    location: 'Hyderabad, TG',
    time: '1 hour ago',
    units: 6,
    severity: 'critical',
    coordinates: '17.3850, 78.4867',
  },
  {
    id: 5,
    type: 'rescue',
    title: 'Water Rescue',
    location: 'Chennai, TN',
    time: '2 hours ago',
    units: 7,
    severity: 'high',
    coordinates: '13.0827, 80.2707',
  },
]

export default function IncidentsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null)

  const filteredIncidents = incidentsList.filter(incident => {
    const matchesSearch =
      incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSeverity = !selectedSeverity || incident.severity === selectedSeverity

    return matchesSearch && matchesSeverity
  })

  const severityColors = {
    critical: 'red',
    high: 'orange',
    medium: 'purple',
    low: 'teal',
  } as const

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header with Filters */}
      <motion.div variants={fadeInUp} className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Incidents</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {filteredIncidents.length} active incident{filteredIncidents.length !== 1 ? 's' : ''}
            </p>
          </div>
          <RgButton variant="default" className="w-full md:w-auto">
            <Plus className="w-4 h-4" />
            Report Incident
          </RgButton>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <RgInput
              placeholder="Search incidents by location or title..."
              icon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              glow="orange"
            />
          </div>
          <RgButton variant="outline" size="lg" className="w-full sm:w-auto">
            <Filter className="w-4 h-4" />
            Filters
          </RgButton>
        </div>

        {/* Severity Filter Badges */}
        <div className="flex flex-wrap gap-2">
          <RgBadge
            variant={!selectedSeverity ? 'default' : 'outline'}
            onClick={() => setSelectedSeverity(null)}
            className="cursor-pointer"
          >
            All Incidents
          </RgBadge>
          {['critical', 'high', 'medium', 'low'].map(severity => (
            <RgBadge
              key={severity}
              variant={selectedSeverity === severity ? 'default' : 'outline'}
              onClick={() => setSelectedSeverity(selectedSeverity === severity ? null : severity)}
              className="cursor-pointer capitalize"
            >
              {severity}
            </RgBadge>
          ))}
        </div>
      </motion.div>

      {/* Incidents List */}
      <motion.div variants={fadeInUp} className="space-y-3">
        {filteredIncidents.map((incident, idx) => {
          const incidentType = INCIDENT_TYPES.find(t => t.id === incident.type)
          const severityColor = severityColors[incident.severity as keyof typeof severityColors]

          return (
            <motion.div
              key={incident.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <RgCard glow="orange" interactive hover>
                <RgCardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    {/* Left Section */}
                    <div className="flex gap-4">
                      <div
                        className="w-1 rounded-full"
                        style={{ backgroundColor: incidentType?.color }}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-foreground">{incident.title}</h3>
                          <RgBadge
                            variant="default"
                            size="sm"
                            animated={incident.severity === 'critical'}
                          >
                            {incident.severity.toUpperCase()}
                          </RgBadge>
                        </div>

                        <div className="space-y-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{incident.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{incident.time}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Section */}
                    <div className="flex items-center gap-3 md:justify-end">
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">{incident.units}</div>
                        <div className="text-xs text-muted-foreground">units</div>
                      </div>
                      <RgButton size="sm" variant="glow">
                        View
                      </RgButton>
                    </div>
                  </div>
                </RgCardContent>
              </RgCard>
            </motion.div>
          )
        })}

        {filteredIncidents.length === 0 && (
          <motion.div variants={fadeInUp} className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No incidents found</p>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}
