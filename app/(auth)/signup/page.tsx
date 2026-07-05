'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, User, AlertCircle, Check } from 'lucide-react'
import { RgButton } from '@/components/ui/rg-button'
import { RgInput } from '@/components/ui/rg-input'
import { RgCard, RgCardContent, RgCardDescription, RgCardHeader, RgCardTitle } from '@/components/ui/rg-card'
import { RgBadge } from '@/components/ui/rg-badge'
import { ROUTES } from '@/lib/constants'
import { fadeInUp, staggerContainer } from '@/lib/animations'

const passwordRequirements = [
  { id: 'length', label: 'At least 8 characters', check: (pwd: string) => pwd.length >= 8 },
  { id: 'uppercase', label: 'One uppercase letter', check: (pwd: string) => /[A-Z]/.test(pwd) },
  { id: 'lowercase', label: 'One lowercase letter', check: (pwd: string) => /[a-z]/.test(pwd) },
  { id: 'number', label: 'One number', check: (pwd: string) => /\d/.test(pwd) },
]

export default function SignUpPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    const unmetRequirements = passwordRequirements.filter(
      req => !req.check(formData.password)
    )

    if (unmetRequirements.length > 0) {
      setError('Password does not meet requirements')
      return
    }

    setLoading(true)

    try {
      // TODO: Implement actual registration
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Redirect to signin
      router.push(ROUTES.SIGNIN)
    } catch (err) {
      setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = passwordRequirements.filter(
    req => req.check(formData.password)
  ).length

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
        <RgCard glow="teal">
          <RgCardHeader className="space-y-2">
            <RgCardTitle className="text-2xl">Create Account</RgCardTitle>
            <RgCardDescription>
              Join RescueGrid and help coordinate emergency response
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

              {/* Name Input */}
              <motion.div variants={fadeInUp}>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Full Name
                </label>
                <RgInput
                  type="text"
                  placeholder="John Doe"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  icon={<User className="w-4 h-4" />}
                  glow="teal"
                  required
                />
              </motion.div>

              {/* Email Input */}
              <motion.div variants={fadeInUp}>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Email Address
                </label>
                <RgInput
                  type="email"
                  placeholder="you@rescuegrid.in"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  icon={<Mail className="w-4 h-4" />}
                  glow="teal"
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
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  icon={<Lock className="w-4 h-4" />}
                  glow="teal"
                  required
                />

                {/* Password Requirements */}
                {formData.password && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 space-y-2"
                  >
                    <div className="flex gap-1">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            i < passwordStrength ? 'bg-primary' : 'bg-border'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="space-y-1">
                      {passwordRequirements.map(req => (
                        <div key={req.id} className="flex items-center gap-2 text-xs">
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                              req.check(formData.password)
                                ? 'bg-primary/20 text-primary'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            <Check className="w-2.5 h-2.5" />
                          </div>
                          <span className={req.check(formData.password) ? 'text-foreground' : 'text-muted-foreground'}>
                            {req.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* Confirm Password Input */}
              <motion.div variants={fadeInUp}>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Confirm Password
                </label>
                <RgInput
                  type="password"
                  placeholder="••••••••"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  icon={<Lock className="w-4 h-4" />}
                  glow="teal"
                  required
                />
              </motion.div>

              {/* Terms */}
              <motion.div variants={fadeInUp} className="flex items-start gap-2 text-xs text-muted-foreground">
                <input type="checkbox" className="w-4 h-4 rounded mt-0.5" required />
                <span>
                  I agree to the{' '}
                  <Link href="#" className="text-secondary hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="#" className="text-secondary hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              </motion.div>

              {/* Submit Button */}
              <motion.div variants={fadeInUp}>
                <RgButton
                  type="submit"
                  className="w-full"
                  size="lg"
                  loading={loading}
                  disabled={loading}
                  variant="secondary"
                >
                  Create Account
                </RgButton>
              </motion.div>
            </form>
          </RgCardContent>
        </RgCard>
      </motion.div>

      {/* Sign In Link */}
      <motion.div variants={fadeInUp} className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href={ROUTES.SIGNIN} className="text-secondary hover:text-secondary/80 font-semibold transition-colors">
          Sign in
        </Link>
      </motion.div>
    </motion.div>
  )
}
