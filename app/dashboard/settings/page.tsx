'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Lock, User, Smartphone, Mail, Shield, LogOut } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgInput } from '@/components/ui/rg-input'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle, RgCardDescription } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'

const settingsSections = [
  {
    id: 'profile',
    title: 'Profile Settings',
    icon: User,
    description: 'Manage your account information',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    icon: Bell,
    description: 'Control how you receive alerts',
  },
  {
    id: 'security',
    title: 'Security & Privacy',
    icon: Shield,
    description: 'Manage your security settings',
  },
  {
    id: 'devices',
    title: 'Connected Devices',
    icon: Smartphone,
    description: 'View and manage your devices',
  },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      {/* Header */}
      <motion.div variants={fadeInUp}>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your RescueGrid account preferences</p>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={fadeInUp} className="flex flex-wrap gap-2 border-b border-border/30 pb-4">
        {settingsSections.map(section => {
          const Icon = section.icon
          const isActive = activeTab === section.id
          
          return (
            <button
              key={section.id}
              onClick={() => setActiveTab(section.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                isActive
                  ? 'bg-primary/20 text-primary border border-primary/50'
                  : 'text-muted-foreground hover:bg-navy-900/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{section.title}</span>
            </button>
          )
        })}
      </motion.div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <motion.div variants={fadeInUp} className="space-y-4">
          <RgCard glow="orange">
            <RgCardHeader>
              <RgCardTitle>Personal Information</RgCardTitle>
              <RgCardDescription>Update your profile details</RgCardDescription>
            </RgCardHeader>
            <RgCardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Full Name</label>
                <RgInput defaultValue="John Doe" glow="orange" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Email</label>
                <RgInput type="email" defaultValue="john@rescuegrid.in" glow="orange" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Phone</label>
                <RgInput type="tel" defaultValue="+91 98765 43210" glow="orange" />
              </div>
              <RgButton>Save Changes</RgButton>
            </RgCardContent>
          </RgCard>
        </motion.div>
      )}

      {/* Notifications */}
      {activeTab === 'notifications' && (
        <motion.div variants={fadeInUp} className="space-y-4">
          <RgCard glow="teal">
            <RgCardHeader>
              <RgCardTitle>Notification Preferences</RgCardTitle>
              <RgCardDescription>Choose how you want to receive alerts</RgCardDescription>
            </RgCardHeader>
            <RgCardContent className="space-y-4">
              {[
                { title: 'Critical Incidents', description: 'Get alerts for critical incidents immediately' },
                { title: 'Unit Updates', description: 'Receive updates when units change status' },
                { title: 'System Alerts', description: 'Important system maintenance and alerts' },
                { title: 'Email Digests', description: 'Weekly summary of incidents' },
              ].map(item => (
                <div key={item.title} className="flex items-center justify-between p-3 rounded-lg bg-navy-900/50 border border-border/30">
                  <div>
                    <p className="font-medium text-foreground text-sm">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                </div>
              ))}
              <RgButton variant="secondary">Save Preferences</RgButton>
            </RgCardContent>
          </RgCard>
        </motion.div>
      )}

      {/* Security */}
      {activeTab === 'security' && (
        <motion.div variants={fadeInUp} className="space-y-4">
          <RgCard glow="red">
            <RgCardHeader>
              <RgCardTitle>Password & Security</RgCardTitle>
              <RgCardDescription>Keep your account secure</RgCardDescription>
            </RgCardHeader>
            <RgCardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Current Password</label>
                <RgInput type="password" placeholder="••••••••" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">New Password</label>
                <RgInput type="password" placeholder="••••••••" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Confirm Password</label>
                <RgInput type="password" placeholder="••••••••" />
              </div>
              <RgButton>Update Password</RgButton>
            </RgCardContent>
          </RgCard>

          <RgCard glow="orange">
            <RgCardHeader>
              <RgCardTitle>Two-Factor Authentication</RgCardTitle>
              <RgCardDescription>Add an extra layer of security</RgCardDescription>
            </RgCardHeader>
            <RgCardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground text-sm">2FA Status</p>
                  <p className="text-xs text-muted-foreground">Currently disabled</p>
                </div>
                <RgButton variant="outline" size="sm">Enable 2FA</RgButton>
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>
      )}

      {/* Devices */}
      {activeTab === 'devices' && (
        <motion.div variants={fadeInUp} className="space-y-4">
          <RgCard glow="purple">
            <RgCardHeader>
              <RgCardTitle>Active Sessions</RgCardTitle>
              <RgCardDescription>Manage your connected devices</RgCardDescription>
            </RgCardHeader>
            <RgCardContent>
              <div className="space-y-3">
                {[
                  { device: 'Chrome on Windows', lastActive: 'Now', current: true },
                  { device: 'Safari on iPhone', lastActive: '2 hours ago', current: false },
                  { device: 'Chrome on MacBook', lastActive: '1 day ago', current: false },
                ].map((session, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-navy-900/50 border border-border/30">
                    <div>
                      <p className="font-medium text-foreground text-sm flex items-center gap-2">
                        {session.device}
                        {session.current && <RgBadge variant="default" size="sm">Current</RgBadge>}
                      </p>
                      <p className="text-xs text-muted-foreground">Last active: {session.lastActive}</p>
                    </div>
                    <RgButton variant="outline" size="sm">Sign Out</RgButton>
                  </div>
                ))}
              </div>
            </RgCardContent>
          </RgCard>
        </motion.div>
      )}

      {/* Danger Zone */}
      <motion.div variants={fadeInUp}>
        <RgCard glow="red">
          <RgCardHeader>
            <RgCardTitle className="text-red">Danger Zone</RgCardTitle>
            <RgCardDescription>Irreversible actions</RgCardDescription>
          </RgCardHeader>
          <RgCardContent className="space-y-3">
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red/50 text-red hover:bg-red/10 transition-colors">
              <LogOut className="w-4 h-4" />
              Sign Out from All Devices
            </button>
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red/50 text-red hover:bg-red/10 transition-colors">
              <Smartphone className="w-4 h-4" />
              Delete Account
            </button>
          </RgCardContent>
        </RgCard>
      </motion.div>
    </motion.div>
  )
}
