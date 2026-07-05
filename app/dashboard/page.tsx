'use client'

import { motion } from 'framer-motion'
import { AlertTriangle, MapPin, Truck, Activity, TrendingUp, Users } from 'lucide-react'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { RgButton } from '@/components/ui/rg-button'
import { staggerContainer, fadeInUp } from '@/lib/animations'
import { INCIDENT_TYPES, UNIT_STATUSES, UNIT_STATUS_COLORS } from '@/lib/constants'

const metrics = [
  { label: 'Active Incidents', value: '12', change: '+2', icon: AlertTriangle, color: 'orange' },
  { label: 'Units Responding', value: '42', change: '+5', icon: Truck, color: 'teal' },
  { label: 'Coverage Area', value: '98%', change: '+1%', icon: MapPin, color: 'purple' },
  { label: 'Response Time', value: '5.2m', change: '-0.8m', icon: Activity, color: 'green' },
]

const recentIncidents = [
  { id: 1, type: 'fire', location: 'Delhi', units: 5, time: '2 mins ago' },
  { id: 2, type: 'medical', location: 'Mumbai', units: 3, time: '15 mins ago' },
  { id: 3, type: 'accident', location: 'Bangalore', units: 4, time: '32 mins ago' },
  { id: 4, type: 'rescue', location: 'Chennai', units: 6, time: '1 hour ago' },
]

const unitsStatus = [
  { status: 'available', count: 892, percentage: 74 },
  { status: 'responding', count: 156, percentage: 13 },
  { status: 'on_scene', count: 98, percentage: 8 },
  { status: 'unavailable', count: 54, percentage: 5 },
]

export default function DashboardPage() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => {
          const Icon = metric.icon
          const glowMap = { orange: 'orange', teal: 'teal', purple: 'purple', green: 'teal' } as any
          
          return (
            <motion.div key={metric.label} variants={fadeInUp} transition={{ delay: idx * 0.1 }}>
              <RgCard glow={glowMap[metric.color]}>
                <RgCardHeader className="flex flex-row items-center justify-between pb-2">
                  <RgCardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.label}
                  </RgCardTitle>
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </RgCardHeader>
                <RgCardContent>
                  <div className="text-2xl font-bold text-foreground">{metric.value}</div>
                  <p className="text-xs text-primary mt-2">{metric.change} from last hour</p>
                </RgCardContent>
              </RgCard>
            </motion.div>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Incidents */}
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          <RgCard glow="orange">
            <RgCardHeader className="flex flex-row items-center justify-between">
              <RgCardTitle>Recent Incidents</RgCardTitle>
              <RgButton size="sm" variant="outline">
                View All
              </RgButton>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-3">
                {recentIncidents.map((incident, idx) => {
                  const incidentType = INCIDENT_TYPES.find(t => t.id === incident.type)
                  return (
                    <motion.div
                      key={incident.id}
                      variants={fadeInUp}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-lg bg-navy-900/50 border border-border/30 hover:border-primary/50 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full animate-pulse"
                          style={{ backgroundColor: incidentType?.color }}
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">{incident.location}</p>
                          <p className="text-xs text-muted-foreground">{incidentType?.label}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <RgBadge variant="secondary" size="sm">
                          {incident.units} units
                        </RgBadge>
                        <span className="text-xs text-muted-foreground min-w-fit">{incident.time}</span>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>

        {/* Units Status */}
        <motion.div variants={fadeInUp}>
          <RgCard glow="teal">
            <RgCardHeader>
              <RgCardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Units Status
              </RgCardTitle>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-3">
                {unitsStatus.map(status => (
                  <motion.div key={status.status} variants={fadeInUp}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-muted-foreground capitalize">
                        {status.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-semibold text-foreground">{status.count}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-navy-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${status.percentage}%` }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className="h-full bg-gradient-to-r from-primary to-secondary"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>
      </div>

      {/* Call to Action */}
      <motion.div variants={fadeInUp}>
        <RgCard glow="red">
          <RgCardHeader className="flex flex-row items-center justify-between">
            <div>
              <RgCardTitle className="text-lg">Emergency Alert System</RgCardTitle>
              <p className="text-sm text-muted-foreground mt-1">Broadcast urgent messages to all units</p>
            </div>
            <RgButton variant="glow" size="sm">
              Send Alert
            </RgButton>
          </RgCardHeader>
        </RgCard>
      </motion.div>
    </motion.div>
  )
}
