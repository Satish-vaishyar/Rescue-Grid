'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, MapPin, Send, Check } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgInput } from '@/components/ui/rg-input'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle, RgCardDescription } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { INCIDENT_TYPES } from '@/lib/constants'
import { staggerContainer, fadeInUp } from '@/lib/animations'

export default function CitizenReportPage() {
  const [formData, setFormData] = useState({
    type: 'fire',
    location: '',
    description: '',
    name: '',
    phone: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Simulate submission
      await new Promise(resolve => setTimeout(resolve, 2000))
      setSubmitted(true)
      setTimeout(() => {
        setSubmitted(false)
        setFormData({ type: 'fire', location: '', description: '', name: '', phone: '' })
      }, 3000)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header */}
      <motion.div variants={fadeInUp}>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <AlertTriangle className="w-8 h-8 text-orange" />
          Report Emergency
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Help us respond faster by providing incident details</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Form */}
        <motion.div variants={fadeInUp} className="lg:col-span-2">
          <RgCard glow="orange">
            <RgCardHeader>
              <RgCardTitle>Emergency Report Form</RgCardTitle>
              <RgCardDescription>Provide details about the emergency situation</RgCardDescription>
            </RgCardHeader>
            <RgCardContent>
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4"
                  >
                    <Check className="w-8 h-8 text-primary" />
                  </motion.div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Report Submitted</h3>
                  <p className="text-muted-foreground mb-4">Emergency services are being dispatched to your location</p>
                  <p className="text-sm text-secondary font-semibold">Help is on the way!</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Incident Type */}
                  <motion.div variants={fadeInUp}>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Type of Emergency
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    >
                      {INCIDENT_TYPES.map(type => (
                        <option key={type.id} value={type.id}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </motion.div>

                  {/* Location */}
                  <motion.div variants={fadeInUp}>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Location
                    </label>
                    <RgInput
                      name="location"
                      placeholder="Building address or landmark"
                      value={formData.location}
                      onChange={handleChange}
                      icon={<MapPin className="w-4 h-4" />}
                      glow="orange"
                      required
                    />
                  </motion.div>

                  {/* Description */}
                  <motion.div variants={fadeInUp}>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Describe the Situation
                    </label>
                    <textarea
                      name="description"
                      placeholder="Provide as many details as possible..."
                      value={formData.description}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
                      required
                    />
                  </motion.div>

                  {/* Name */}
                  <motion.div variants={fadeInUp}>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Your Name
                    </label>
                    <RgInput
                      name="name"
                      placeholder="Full name"
                      value={formData.name}
                      onChange={handleChange}
                      glow="orange"
                      required
                    />
                  </motion.div>

                  {/* Phone */}
                  <motion.div variants={fadeInUp}>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Contact Number
                    </label>
                    <RgInput
                      name="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      glow="orange"
                      required
                    />
                  </motion.div>

                  {/* Submit */}
                  <motion.div variants={fadeInUp}>
                    <RgButton
                      type="submit"
                      className="w-full"
                      size="lg"
                      loading={isLoading}
                      disabled={isLoading}
                    >
                      <Send className="w-4 h-4" />
                      Send Report
                    </RgButton>
                  </motion.div>

                  <p className="text-xs text-muted-foreground text-center">
                    Your report will be immediately transmitted to emergency services
                  </p>
                </form>
              )}
            </RgCardContent>
          </RgCard>
        </motion.div>

        {/* Information Card */}
        <motion.div variants={fadeInUp} className="space-y-4">
          <RgCard glow="teal">
            <RgCardHeader>
              <RgCardTitle className="text-base">Important Information</RgCardTitle>
            </RgCardHeader>
            <RgCardContent className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-foreground mb-1">Stay Safe</p>
                <p className="text-muted-foreground text-xs">Move away from immediate danger if possible</p>
              </div>
              <div className="border-t border-border/30 pt-3">
                <p className="font-semibold text-foreground mb-1">Be Accurate</p>
                <p className="text-muted-foreground text-xs">Provide your exact location for faster response</p>
              </div>
              <div className="border-t border-border/30 pt-3">
                <p className="font-semibold text-foreground mb-1">Stay on Line</p>
                <p className="text-muted-foreground text-xs">Emergency services may need additional details</p>
              </div>
            </RgCardContent>
          </RgCard>

          <RgCard glow="red">
            <RgCardHeader>
              <RgCardTitle className="text-base">Emergency Hotlines</RgCardTitle>
            </RgCardHeader>
            <RgCardContent className="space-y-2 text-sm">
              <div>
                <p className="font-semibold text-red">Fire: 101</p>
                <p className="text-muted-foreground text-xs">Immediate fire response</p>
              </div>
              <div>
                <p className="font-semibold text-red">Police: 100</p>
                <p className="text-muted-foreground text-xs">Crime and law enforcement</p>
              </div>
              <div>
                <p className="font-semibold text-red">Ambulance: 102</p>
                <p className="text-muted-foreground text-xs">Medical emergency response</p>
              </div>
              <div>
                <p className="font-semibold text-red">Disaster: 1090</p>
                <p className="text-muted-foreground text-xs">Disaster management services</p>
              </div>
            </RgCardContent>
          </RgCard>

          <RgCard glow="purple">
            <RgCardHeader>
              <RgCardTitle className="text-base">Response Time</RgCardTitle>
            </RgCardHeader>
            <RgCardContent>
              <div className="text-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-3xl font-bold text-secondary mb-2"
                >
                  5.2 min
                </motion.div>
                <p className="text-xs text-muted-foreground">Average response time in your area</p>
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>
      </div>
    </motion.div>
  )
}
