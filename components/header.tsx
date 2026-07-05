'use client'

import { Bell, Clock, MapPin, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard } from '@/components/ui/rg-card'
import { cn } from '@/lib/utils'

interface HeaderProps {
  title?: string
  subtitle?: string
}

export function Header({ title = 'Dashboard', subtitle }: HeaderProps) {
  return (
    <header className="border-b border-border/50 backdrop-blur-md bg-navy-900/50 sticky top-0 z-40">
      <div className="px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Title Section */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </motion.div>

        {/* Right Section */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-2"
        >
          {/* Status Indicators */}
          <RgCard className="px-4 py-2 flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green animate-pulse" />
              <span className="text-muted-foreground">Active Units:</span>
              <span className="font-semibold text-foreground">42</span>
            </div>
          </RgCard>

          {/* Notification Bell */}
          <RgButton size="icon_sm" variant="outline">
            <Bell className="w-4 h-4" />
          </RgButton>

          {/* User Profile */}
          <RgButton size="icon_sm" variant="outline" className="rounded-full">
            <div className="w-4 h-4 rounded-full bg-primary" />
          </RgButton>
        </motion.div>
      </div>

      {/* Live Status Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="px-6 py-3 bg-navy-900/50 border-t border-border/30 flex flex-wrap items-center gap-4 text-sm"
      >
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Last Updated: Just now</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span>Coverage: National</span>
        </div>
        <div className="hidden lg:flex items-center gap-2 text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>Responders: 1,203 Active</span>
        </div>
      </motion.div>
    </header>
  )
}
