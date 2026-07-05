'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BackgroundPaths } from '@/components/ui/background-paths'
import { RgButton } from '@/components/ui/rg-button'
import { RgCard, RgCardContent, RgCardDescription, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { ROUTES } from '@/lib/constants'
import { fadeInUp, staggerContainer } from '@/lib/animations'

export default function Home() {
  return (
    <div className="w-full">
      {/* Hero Section with Background Paths */}
      <BackgroundPaths title="RescueGrid" />

      {/* Features Section */}
      <section className="min-h-screen bg-navy-950 flex flex-col items-center justify-center p-4 md:p-8">
        <motion.div
          className="max-w-6xl w-full"
          initial="initial"
          animate="animate"
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Emergency Intelligence Platform
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Real-time coordination, intelligence, and response management for India's emergency services
            </p>
          </motion.div>

          {/* Feature Cards */}
          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
          >
            <RgCard glow="orange">
              <RgCardHeader>
                <RgCardTitle className="text-lg">Real-time Coordination</RgCardTitle>
              </RgCardHeader>
              <RgCardContent>
                <RgCardDescription>
                  Instantly coordinate emergency response units across India with live tracking and status updates.
                </RgCardDescription>
              </RgCardContent>
            </RgCard>

            <RgCard glow="teal">
              <RgCardHeader>
                <RgCardTitle className="text-lg">Incident Intelligence</RgCardTitle>
              </RgCardHeader>
              <RgCardContent>
                <RgCardDescription>
                  Analyze incident patterns and trends with advanced analytics and predictive insights.
                </RgCardDescription>
              </RgCardContent>
            </RgCard>

            <RgCard glow="red">
              <RgCardHeader>
                <RgCardTitle className="text-lg">SOS Shield</RgCardTitle>
              </RgCardHeader>
              <RgCardContent>
                <RgCardDescription>
                  Emergency alert system connecting citizens directly to first responders in critical situations.
                </RgCardDescription>
              </RgCardContent>
            </RgCard>
          </motion.div>

          {/* CTA Section */}
          <motion.div variants={fadeInUp} className="text-center">
            <p className="text-muted-foreground mb-6">Ready to transform emergency response?</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={ROUTES.SIGNIN}>
                <RgButton size="lg" variant="default">
                  Sign In
                </RgButton>
              </Link>
              <Link href={ROUTES.SIGNUP}>
                <RgButton size="lg" variant="outline">
                  Create Account
                </RgButton>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </section>
    </div>
  )
}
