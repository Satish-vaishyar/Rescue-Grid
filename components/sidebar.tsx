'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Menu, X, LayoutDashboard, AlertTriangle, Truck, MapPin, Hospital, Users, Newspaper, BarChart3, Shield, Settings } from 'lucide-react'
import { ROUTES } from '@/lib/constants'
import { RgButton } from '@/components/ui/rg-button'
import { cn } from '@/lib/utils'

const NAVIGATION_ITEMS = [
  { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Incidents', href: ROUTES.INCIDENTS, icon: AlertTriangle },
  { label: 'Units', href: ROUTES.UNITS, icon: Truck },
  { label: 'Geofences', href: ROUTES.GEOFENCES, icon: MapPin },
  { label: 'Hospitals', href: ROUTES.HOSPITALS, icon: Hospital },
  { label: 'Volunteers', href: ROUTES.VOLUNTEERS, icon: Users },
  { label: 'News Feed', href: ROUTES.NEWS, icon: Newspaper },
  { label: 'Analytics', href: ROUTES.ANALYTICS, icon: BarChart3 },
  { label: 'SOS Shield', href: ROUTES.SOS_SHIELD, icon: Shield },
  { label: 'Settings', href: ROUTES.SETTINGS, icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile Toggle */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <RgButton
          size="icon_sm"
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </RgButton>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: isOpen ? 0 : -280 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={cn(
          'fixed left-0 top-0 h-screen w-72 bg-sidebar border-r border-sidebar-border backdrop-blur-xl z-40',
          'md:translate-x-0 md:static flex flex-col overflow-hidden'
        )}
      >
        {/* Logo */}
        <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
          <Link href={ROUTES.DASHBOARD} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
              R
            </div>
            <div>
              <div className="font-bold text-foreground text-lg leading-none">RescueGrid</div>
              <div className="text-xs text-muted-foreground">Command Center</div>
            </div>
          </Link>
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAVIGATION_ITEMS.map((item, index) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon
            return (
              <motion.div key={item.href} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: index * 0.05 }}>
                <Link href={item.href}>
                  <button
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                      isActive
                        ? 'bg-primary/20 text-primary border-l-2 border-primary'
                        : 'text-muted-foreground hover:bg-sidebar-accent/10 hover:text-foreground'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="ml-auto w-1 h-6 bg-primary rounded-r-full"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </button>
                </Link>
              </motion.div>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-sidebar-border space-y-3">
          <div className="px-4 py-3 rounded-lg bg-sidebar-accent/5 border border-sidebar-border">
            <p className="text-xs text-muted-foreground mb-2">Signed in as</p>
            <p className="text-sm font-semibold text-foreground truncate">Commander</p>
          </div>
          <RgButton variant="outline" className="w-full" size="sm">
            Sign Out
          </RgButton>
        </div>
      </motion.aside>
    </>
  )
}
