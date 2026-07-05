'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Calendar, BarChart3 } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'

const analyticsMetrics = [
  {
    title: 'Total Incidents This Month',
    value: '487',
    change: '+12.5%',
    isPositive: false,
    trend: 'up',
    icon: AlertTriangle,
  },
  {
    title: 'Average Response Time',
    value: '5.2 min',
    change: '-8.2%',
    isPositive: true,
    trend: 'down',
    icon: TrendingDown,
  },
  {
    title: 'Units Availability',
    value: '94.8%',
    change: '+2.1%',
    isPositive: true,
    trend: 'up',
    icon: TrendingUp,
  },
  {
    title: 'Resolved Cases',
    value: '412',
    change: '+18.3%',
    isPositive: true,
    trend: 'up',
    icon: CheckCircle,
  },
]

const incidentsByType = [
  { type: 'Fire', count: 128, percentage: 26 },
  { type: 'Medical', count: 156, percentage: 32 },
  { type: 'Accident', count: 98, percentage: 20 },
  { type: 'Crime', count: 65, percentage: 13 },
  { type: 'Other', count: 40, percentage: 9 },
]

const responseTimeData = [
  { time: '0-2 min', count: 234, color: 'from-primary to-orange' },
  { time: '2-5 min', count: 189, color: 'from-secondary to-teal' },
  { time: '5-10 min', count: 45, color: 'from-purple to-pink' },
  { time: '10+ min', count: 19, color: 'from-gray-600 to-gray-700' },
]

// Mock imports (these would come from lucide-react)
const AlertTriangle = () => null
const CheckCircle = () => null

export default function AnalyticsPage() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header */}
      <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics & Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time insights and performance metrics</p>
        </div>
        <RgButton variant="outline" className="w-full md:w-auto">
          <Calendar className="w-4 h-4" />
          Select Period
        </RgButton>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsMetrics.map((metric, idx) => {
          const Icon = metric.icon
          const isTrendUp = metric.trend === 'up'
          
          return (
            <motion.div key={metric.title} variants={fadeInUp} transition={{ delay: idx * 0.1 }}>
              <RgCard glow={metric.isPositive ? 'teal' : 'orange'}>
                <RgCardHeader className="flex flex-row items-center justify-between pb-2">
                  <RgCardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </RgCardTitle>
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </RgCardHeader>
                <RgCardContent>
                  <div className="text-2xl font-bold text-foreground">{metric.value}</div>
                  <div className={`text-xs mt-2 flex items-center gap-1 ${metric.isPositive ? 'text-primary' : 'text-orange'}`}>
                    {isTrendUp ? '↑' : '↓'} {metric.change}
                  </div>
                </RgCardContent>
              </RgCard>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incidents by Type */}
        <motion.div variants={fadeInUp}>
          <RgCard glow="orange">
            <RgCardHeader>
              <RgCardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Incidents by Type
              </RgCardTitle>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-4">
                {incidentsByType.map((item, idx) => (
                  <motion.div key={item.type} variants={fadeInUp} transition={{ delay: idx * 0.05 }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{item.type}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{item.count}</span>
                        <RgBadge variant="secondary" size="sm">{item.percentage}%</RgBadge>
                      </div>
                    </div>
                    <div className="w-full h-3 rounded-full bg-navy-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ delay: 0.2 + idx * 0.1, duration: 1 }}
                        className="h-full bg-gradient-to-r from-primary to-orange"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>

        {/* Response Time Distribution */}
        <motion.div variants={fadeInUp}>
          <RgCard glow="teal">
            <RgCardHeader>
              <RgCardTitle>Response Time Distribution</RgCardTitle>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-4">
                {responseTimeData.map((item, idx) => (
                  <motion.div key={item.time} variants={fadeInUp} transition={{ delay: idx * 0.05 }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">{item.time}</span>
                      <RgBadge variant="secondary" size="sm">{item.count}</RgBadge>
                    </div>
                    <div className="w-full h-3 rounded-full bg-navy-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.count / 300) * 100}%` }}
                        transition={{ delay: 0.2 + idx * 0.1, duration: 1 }}
                        className={`h-full bg-gradient-to-r ${item.color}`}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>
      </div>

      {/* Performance Summary */}
      <motion.div variants={fadeInUp}>
        <RgCard glow="purple">
          <RgCardHeader>
            <RgCardTitle>Performance Summary</RgCardTitle>
          </RgCardHeader>
          <RgCardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">98.5%</div>
                <p className="text-xs text-muted-foreground mt-1">System Uptime</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary">1,203</div>
                <p className="text-xs text-muted-foreground mt-1">Active Responders</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange">487</div>
                <p className="text-xs text-muted-foreground mt-1">Incidents Handled</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green">4.9/5</div>
                <p className="text-xs text-muted-foreground mt-1">Satisfaction Score</p>
              </div>
            </div>
          </RgCardContent>
        </RgCard>
      </motion.div>
    </motion.div>
  )
}
