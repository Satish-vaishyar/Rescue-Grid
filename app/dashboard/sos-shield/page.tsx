'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, AlertTriangle, MapPin, Clock, Phone, MessageCircle, Smartphone } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle, RgCardDescription } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp, pulseGlow } from '@/lib/animations'

const sosAlerts = [
  {
    id: 1,
    type: 'Alert',
    location: 'Sector 12, Delhi',
    caller: 'Rajesh Kumar',
    phone: '+91 98765 43210',
    time: '5 mins ago',
    status: 'Active',
    priority: 'critical',
  },
  {
    id: 2,
    type: 'Medical',
    location: 'Hospital Road, Mumbai',
    caller: 'Priya Singh',
    phone: '+91 87654 32109',
    time: '18 mins ago',
    status: 'Responded',
    priority: 'high',
  },
  {
    id: 3,
    type: 'Emergency',
    location: 'MG Road, Bangalore',
    caller: 'Amit Patel',
    phone: '+91 76543 21098',
    time: '45 mins ago',
    status: 'Resolved',
    priority: 'medium',
  },
]

const emergencyContacts = [
  { name: 'Fire Department', phone: '101', icon: AlertTriangle },
  { name: 'Police', phone: '100', icon: Shield },
  { name: 'Ambulance', phone: '102', icon: Phone },
  { name: 'Disaster Management', phone: '1090', icon: AlertTriangle },
]

export default function SOSShieldPage() {
  const [activeAlert, setActiveAlert] = useState<number | null>(1)

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header with Emergency Button */}
      <motion.div variants={fadeInUp} className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Shield className="w-8 h-8 text-red" />
              SOS Shield
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Emergency alert system for citizens</p>
          </div>

          {/* Big Emergency Button */}
          <motion.div
            animate={pulseGlow.animate}
            className="h-24 w-24 rounded-full bg-gradient-to-br from-red to-orange flex items-center justify-center cursor-pointer shadow-2xl shadow-red/50"
          >
            <div className="text-white text-center">
              <div className="text-3xl font-bold">SOS</div>
              <div className="text-xs">Emergency</div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Active Alerts', value: '3', color: 'red' },
          { label: 'Response Time', value: '3.2 min', color: 'orange' },
          { label: 'Success Rate', value: '98.5%', color: 'teal' },
        ].map((stat, idx) => (
          <motion.div key={stat.label} variants={fadeInUp} transition={{ delay: idx * 0.1 }}>
            <RgCard glow={stat.color as any}>
              <RgCardContent className="pt-4">
                <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              </RgCardContent>
            </RgCard>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Alerts List */}
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          <RgCard glow="red">
            <RgCardHeader className="flex flex-row items-center justify-between">
              <RgCardTitle>Active SOS Alerts</RgCardTitle>
              <RgBadge variant="destructive" animated>{sosAlerts.filter(a => a.status === 'Active').length}</RgBadge>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-3">
                {sosAlerts.map((alert, idx) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => setActiveAlert(alert.id)}
                    className={`p-4 rounded-lg border transition-all cursor-pointer ${
                      activeAlert === alert.id
                        ? 'bg-red/10 border-red/50'
                        : 'bg-navy-900/50 border-border/30 hover:border-red/30'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <motion.div
                          animate={alert.status === 'Active' ? pulseGlow.animate : {}}
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor:
                              alert.priority === 'critical' ? '#e63946' : alert.priority === 'high' ? '#ff6b35' : '#6b5aff',
                          }}
                        />
                        <div>
                          <p className="font-semibold text-foreground">{alert.type} - {alert.location}</p>
                          <p className="text-xs text-muted-foreground">{alert.caller}</p>
                        </div>
                      </div>
                      <RgBadge variant="destructive" size="sm" className="capitalize">
                        {alert.status}
                      </RgBadge>
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {alert.phone}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {alert.time}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>

        {/* Emergency Contacts */}
        <motion.div variants={fadeInUp}>
          <RgCard glow="orange">
            <RgCardHeader>
              <RgCardTitle className="text-lg">Emergency Contacts</RgCardTitle>
            </RgCardHeader>
            <RgCardContent className="space-y-3">
              {emergencyContacts.map((contact, idx) => {
                const Icon = contact.icon
                return (
                  <motion.button
                    key={contact.phone}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="w-full flex items-center justify-between p-3 rounded-lg bg-navy-900/50 border border-orange/30 hover:border-orange/50 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-orange" />
                      <div className="text-left">
                        <p className="text-sm font-semibold text-foreground">{contact.name}</p>
                        <p className="text-xs text-muted-foreground">{contact.phone}</p>
                      </div>
                    </div>
                    <Phone className="w-4 h-4 text-orange" />
                  </motion.button>
                )
              })}
            </RgCardContent>
          </RgCard>
        </motion.div>
      </div>

      {/* Alert Details */}
      {activeAlert && (
        <motion.div variants={fadeInUp}>
          <RgCard glow="red">
            <RgCardHeader>
              <RgCardTitle>Alert Details</RgCardTitle>
            </RgCardHeader>
            <RgCardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Location</p>
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Sector 12, Delhi
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Time Received</p>
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    5 mins ago
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Caller Message</p>
                <p className="p-3 rounded-lg bg-navy-900/50 border border-border/30 text-foreground text-sm">
                  {'"There\'s a fire in my apartment building! Please send help immediately!"'}
                </p>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border/30">
                <RgButton variant="destructive" className="flex-1">
                  <AlertTriangle className="w-4 h-4" />
                  Dispatch Units
                </RgButton>
                <RgButton variant="outline" className="flex-1">
                  <MessageCircle className="w-4 h-4" />
                  Call Caller
                </RgButton>
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>
      )}
    </motion.div>
  )
}
