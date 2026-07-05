'use client'

import { motion } from 'framer-motion'
import { Newspaper, Plus, Calendar, User } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardHeader, RgCardTitle, RgCardDescription } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { staggerContainer, fadeInUp } from '@/lib/animations'

const newsItems = [
  {
    id: 1,
    title: 'New Emergency Response Initiative Launched',
    description: 'RescueGrid launches new initiative to improve emergency response times across India.',
    author: 'Admin',
    date: '2 hours ago',
    category: 'Update',
  },
  {
    id: 2,
    title: 'Volunteer Training Program Success',
    description: 'Over 500 volunteers have completed advanced emergency response training this month.',
    author: 'Communications Team',
    date: '1 day ago',
    category: 'Achievement',
  },
  {
    id: 3,
    title: 'Hospital Network Expansion',
    description: 'RescueGrid integrates 50 new hospitals into the emergency coordination network.',
    author: 'Network Team',
    date: '3 days ago',
    category: 'Network',
  },
  {
    id: 4,
    title: 'Technology Updates & Improvements',
    description: 'Latest software updates improve system reliability and response accuracy.',
    author: 'Tech Team',
    date: '1 week ago',
    category: 'Update',
  },
]

const categoryColors: Record<string, string> = {
  Update: 'orange',
  Achievement: 'teal',
  Network: 'purple',
  Alert: 'red',
}

export default function NewsPage() {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="p-4 md:p-6 space-y-6"
    >
      <motion.div variants={fadeInUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">News Feed</h1>
          <p className="text-sm text-muted-foreground mt-1">Latest updates and announcements</p>
        </div>
        <RgButton variant="default">
          <Plus className="w-4 h-4" />
          Post News
        </RgButton>
      </motion.div>

      <div className="space-y-4">
        {newsItems.map((item, idx) => (
          <motion.div key={item.id} variants={fadeInUp} transition={{ delay: idx * 0.05 }}>
            <RgCard glow={categoryColors[item.category] as any} interactive hover>
              <RgCardHeader className="flex flex-row items-start justify-between">
                <div className="flex-1">
                  <RgCardTitle className="text-lg mb-2">{item.title}</RgCardTitle>
                  <RgCardDescription>{item.description}</RgCardDescription>
                </div>
                <RgBadge variant="default" size="sm" className="whitespace-nowrap">
                  {item.category}
                </RgBadge>
              </RgCardHeader>
              <RgCardContent className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {item.author}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {item.date}
                </div>
              </RgCardContent>
            </RgCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
