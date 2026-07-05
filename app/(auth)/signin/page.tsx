'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, AlertCircle } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgInput } from '@/components/ui/rg-input'
import { RgCard, RgCardContent, RgCardDescription, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { ROUTES } from '@/lib/constants'
import { fadeInUp, staggerContainer } from '@/lib/animations'

export default function SignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // TODO: Implement actual authentication
      // For now, simulate a successful login
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Redirect to dashboard
      router.push(ROUTES.DASHBOARD)
    } catch (err) {
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="space-y-4"
    >
      {/* Logo */}
      <motion.div variants={fadeInUp} className="flex items-center justify-center mb-8">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-primary/50">
          R
        </div>
      </motion.div>

      {/* Card */}
      <motion.div variants={fadeInUp}>
        <RgCard glow="orange">
          <RgCardHeader className="space-y-2">
            <RgCardTitle className="text-2xl">Welcome Back</RgCardTitle>
            <RgCardDescription>
              Sign in to RescueGrid to access the emergency command center
            </RgCardDescription>
          </RgCardHeader>

          <RgCardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Alert */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2 p-3 rounded-lg bg-red/10 border border-red/50"
                >
                  <AlertCircle className="w-4 h-4 text-red mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-red">{error}</span>
                </motion.div>
              )}

              {/* Email Input */}
              <motion.div variants={fadeInUp}>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Email Address
                </label>
                <RgInput
                  type="email"
                  placeholder="commander@rescuegrid.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail className="w-4 h-4" />}
                  glow="orange"
                  required
                />
              </motion.div>

              {/* Password Input */}
              <motion.div variants={fadeInUp}>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Password
                </label>
                <RgInput
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  glow="orange"
                  required
                />
              </motion.div>

              {/* Remember & Forgot */}
              <motion.div variants={fadeInUp} className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-border bg-card" />
                  <span className="text-muted-foreground">Remember me</span>
                </label>
                <Link href="#" className="text-primary hover:text-primary/80 transition-colors">
                  Forgot password?
                </Link>
              </motion.div>

              {/* Submit Button */}
              <motion.div variants={fadeInUp}>
                <RgButton
                  type="submit"
                  className="w-full"
                  size="lg"
                  loading={loading}
                  disabled={loading}
                >
                  Sign In
                </RgButton>
              </motion.div>
            </form>
          </RgCardContent>
        </RgCard>
      </motion.div>

      {/* Sign Up Link */}
      <motion.div variants={fadeInUp} className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link href={ROUTES.SIGNUP} className="text-primary hover:text-primary/80 font-semibold transition-colors">
          Create one
        </Link>
      </motion.div>

      {/* Demo Credentials */}
      <motion.div variants={fadeInUp} className="p-3 rounded-lg bg-navy-900/50 border border-secondary/20 text-xs text-muted-foreground">
        <p className="font-semibold mb-1 text-secondary">Demo Credentials:</p>
        <p>Email: demo@rescuegrid.in</p>
        <p>Password: demo123</p>
      </motion.div>
    </motion.div>
  )
}
