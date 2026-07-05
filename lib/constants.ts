/**
 * RescueGrid Configuration Constants
 */

export const SITE_CONFIG = {
  name: 'RescueGrid',
  description: 'Real-time Emergency Intelligence Platform',
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
  version: '1.0.0',
}

export const COLORS = {
  navy950: '#0f1219',
  navy900: '#1a1f2e',
  navy800: '#262d3f',
  navy700: '#404a5c',
  orange: '#ff6b35',
  teal: '#00d4ff',
  red: '#e63946',
  purple: '#6b5aff',
  green: '#26d07c',
  textPrimary: '#f2f2f2',
  textSecondary: '#a6a6a6',
}

export const ROUTES = {
  HOME: '/',
  SIGNIN: '/signin',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  INCIDENTS: '/incidents',
  UNITS: '/units',
  GEOFENCES: '/geofences',
  HOSPITALS: '/hospitals',
  VOLUNTEERS: '/volunteers',
  NEWS: '/news',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  CITIZEN_REPORT: '/citizen-report',
  SOS_SHIELD: '/sos-shield',
  LIVE_TRACKING: '/live-tracking',
} as const

export const NAVIGATION_ITEMS = [
  { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Incidents', href: ROUTES.INCIDENTS, icon: 'AlertTriangle' },
  { label: 'Units', href: ROUTES.UNITS, icon: 'Truck' },
  { label: 'Geofences', href: ROUTES.GEOFENCES, icon: 'MapPin' },
  { label: 'Hospitals', href: ROUTES.HOSPITALS, icon: 'Hospital' },
  { label: 'Volunteers', href: ROUTES.VOLUNTEERS, icon: 'Users' },
  { label: 'News Feed', href: ROUTES.NEWS, icon: 'Newspaper' },
  { label: 'Analytics', href: ROUTES.ANALYTICS, icon: 'BarChart3' },
  { label: 'SOS Shield', href: ROUTES.SOS_SHIELD, icon: 'Shield' },
  { label: 'Settings', href: ROUTES.SETTINGS, icon: 'Settings' },
]

export const INCIDENT_TYPES = [
  { id: 'fire', label: 'Fire', color: '#ff6b35' },
  { id: 'medical', label: 'Medical Emergency', color: '#e63946' },
  { id: 'accident', label: 'Accident', color: '#ffc300' },
  { id: 'crime', label: 'Crime', color: '#d62828' },
  { id: 'rescue', label: 'Rescue Operation', color: '#00d4ff' },
  { id: 'other', label: 'Other', color: '#6b5aff' },
]

export const UNIT_STATUSES = {
  AVAILABLE: 'available',
  RESPONDING: 'responding',
  ON_SCENE: 'on_scene',
  UNAVAILABLE: 'unavailable',
  OFFLINE: 'offline',
}

export const UNIT_STATUS_COLORS = {
  available: '#26d07c',
  responding: '#ff6b35',
  on_scene: '#ffc300',
  unavailable: '#9ca3af',
  offline: '#6b7280',
}

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
}

export const CACHE_TIMES = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
}
