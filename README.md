# RescueGrid - Emergency Intelligence Platform

A sophisticated real-time emergency response coordination platform for India with advanced analytics, unit tracking, and citizen emergency alerts.

## Overview

RescueGrid is built with a "Command Intelligence" aesthetic featuring a dark-first design with orange, teal, and red accent colors. The platform provides real-time coordination of emergency response units, incident tracking, hospital management, and a citizen SOS alert system.

## Tech Stack

- **Framework**: Next.js 16 with TypeScript
- **UI Framework**: React 19.2.4
- **Styling**: Tailwind CSS 4.2 with custom design tokens
- **Animation**: Framer Motion 11.11.0
- **Components**: Shadcn/ui + Custom RescueGrid Components
- **Icons**: Lucide React 0.564.0
- **Visualization**: Canvas-based 3D scenes

## Color Palette

- **Primary**: Navy-950 (#0f1219)
- **Accents**: 
  - Orange (#ff6b35) - Primary action
  - Teal (#00d4ff) - Secondary action
  - Red (#e63946) - Critical alerts
  - Purple & Green for additional data visualization

## Architecture

### Layout Structure

```
app/
├── (auth)/
│   ├── signin/
│   ├── signup/
│   └── layout.tsx
├── dashboard/
│   ├── page.tsx (Main dashboard)
│   ├── incidents/
│   ├── units/
│   ├── geofences/
│   ├── hospitals/
│   ├── volunteers/
│   ├── news/
│   ├── analytics/
│   ├── sos-shield/
│   ├── live-tracking/
│   ├── settings/
│   └── layout.tsx
├── page.tsx (Home landing page)
├── layout.tsx (Root layout)
└── globals.css
```

### Custom Components

#### UI Primitives
- **RgButton**: Multi-variant button with glow effects
- **RgInput**: Form input with optional icons and validation
- **RgCard**: Glassmorphic card with glow borders
- **RgBadge**: Status badges with animation support

#### Layout Components
- **Sidebar**: Responsive sidebar navigation with mobile toggle
- **Header**: Top bar with status indicators
- **DashboardLayout**: Main layout wrapper for authenticated pages

#### 3D & Visualization
- **GlobeScene**: Interactive globe visualization showing emergency coverage
- **ParticleField**: Network activity visualization with mouse interactivity

## Pages & Features

### Public Pages
- **Home** (`/`): Landing page with feature overview
- **Sign In** (`/signin`): Authentication page
- **Sign Up** (`/signup`): Account creation with password validation

### Dashboard Pages (Protected)
- **Dashboard** (`/dashboard`): Real-time metrics, recent incidents, unit status
- **Incidents** (`/incidents`): Searchable incident list with severity filtering
- **Units** (`/units`): Unit tracking with battery, signal, and crew info
- **Geofences** (`/geofences`): Emergency response zones
- **Hospitals** (`/hospitals`): Real-time bed availability
- **Volunteers** (`/volunteers`): Volunteer management and hours tracking
- **News Feed** (`/news`): Latest announcements and updates
- **Analytics** (`/analytics`): Incident trends, response times, performance metrics
- **SOS Shield** (`/sos-shield`): Emergency alert system with active alerts
- **Live Tracking** (`/live-tracking`): Real-time unit locations with 3D visualization
- **Settings** (`/settings`): Profile, notifications, security, devices

## Animation System

Built-in animation utilities via Framer Motion:
- `fadeInUp/Down/Left/Right`: Directional fade animations
- `scaleIn`: Zoom entrance effect
- `slideIn`: Slide entrance from any direction
- `staggerContainer`: Stagger children animation
- `pulseGlow`: Pulsing opacity effect
- `glowBorder`: Animated border glow
- `pageTransition`: Full-page transitions

Custom CSS animations:
- `pulse-glow`: Pulsing opacity
- `scan-line`: Vertical scan effect
- `float`: Floating motion
- `shimmer`: Shimmer effect
- `glow-border`: Animated border glow

## Design System

### CSS Variables (globals.css)
All colors use oklch() color space for better color accuracy:
- `--navy-950` through `--navy-700`: Base colors
- `--orange`, `--teal`, `--red`: Accent colors
- `--text-primary`, `--text-secondary`: Text colors
- `--glass-border`, `--glass-bg`: Glassmorphism utilities

### Tailwind Extensions
- Custom animations with `animate-pulse-glow`, `animate-glow-border`
- Glassmorphism utility classes (`.glass`, `.glass-dark`)
- Text glow utilities (`.text-glow`, `.text-glow-teal`)

## Component Examples

### RgButton Usage
```tsx
<RgButton 
  variant="glow" 
  size="lg"
  animation="pulse"
  loading={isLoading}
>
  Send Alert
</RgButton>
```

### RgCard Usage
```tsx
<RgCard glow="orange" interactive>
  <RgCardHeader>
    <RgCardTitle>Incidents</RgCardTitle>
  </RgCardHeader>
  <RgCardContent>
    {/* Content */}
  </RgCardContent>
</RgCard>
```

### Animation Usage
```tsx
<motion.div
  initial="initial"
  animate="animate"
  variants={staggerContainer}
>
  {children.map((child, idx) => (
    <motion.div
      key={idx}
      variants={fadeInUp}
      transition={{ delay: idx * 0.1 }}
    >
      {child}
    </motion.div>
  ))}
</motion.div>
```

## Constants & Configuration

All constants defined in `lib/constants.ts`:
- `ROUTES`: All application routes
- `COLORS`: Color definitions
- `NAVIGATION_ITEMS`: Sidebar navigation
- `INCIDENT_TYPES`: Incident categories
- `UNIT_STATUSES`: Unit status definitions
- `PAGINATION`: Default pagination settings
- `CACHE_TIMES`: Cache duration settings

## Responsive Design

- **Mobile-first** approach with Tailwind responsive prefixes
- **Sidebar**: Collapse on mobile with hamburger toggle
- **Grid layouts**: Adapt from 1 column (mobile) to 4 columns (desktop)
- **Touch-friendly**: Larger tap targets, proper spacing

## Performance Optimizations

- Lazy-loaded animations with Framer Motion
- Canvas-based visualizations for efficiency
- Responsive image handling
- Optimized SVG icons via Lucide
- CSS-in-JS with Tailwind for minimal bundle size

## Getting Started

### Installation
```bash
npm install
# or
pnpm install
```

### Development
```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials
- **Email**: demo@rescuegrid.in
- **Password**: demo123

## File Structure

Key files to understand:
- `app/layout.tsx`: Root layout with fonts and metadata
- `app/globals.css`: Design tokens and animations
- `tailwind.config.ts`: Tailwind configuration
- `lib/constants.ts`: Configuration constants
- `lib/animations.ts`: Framer Motion animation presets
- `lib/utils.ts`: Utility functions (cn helper)
- `components/ui/`: Reusable UI components
- `components/sidebar.tsx`: Main navigation
- `components/header.tsx`: Page header
- `components/scenes/`: 3D visualizations

## Customization

### Changing Colors
1. Update `globals.css` CSS variables (`:root` section)
2. Update `lib/constants.ts` COLORS object
3. Components automatically use the updated palette

### Adding New Pages
1. Create route folder in `app/dashboard/`
2. Add `page.tsx` file
3. Add route to `lib/constants.ts` ROUTES
4. Add navigation item to NAVIGATION_ITEMS

### Modifying Components
- RgButton variants: Edit `rgButtonVariants` in `components/ui/rg-button.tsx`
- RgCard styles: Edit `components/ui/rg-card.tsx`
- Animations: Update `lib/animations.ts` or `globals.css`

## Future Enhancements

- Real-time WebSocket integration for live updates
- 3D geographic map with React Three Fiber
- Advanced analytics with chart.js/recharts
- Database integration for persistence
- Authentication system (Supabase/Auth.js)
- Push notifications
- Multi-language support
- Dark/light theme toggle

## Notes

- All pages currently use mock data
- 3D scenes render via Canvas API
- Glassmorphism effects use backdrop-blur CSS
- Mobile-responsive navigation with Framer Motion animations
- All routes documented in ROUTES constant

---

Built with precision and care for emergency response coordination.
