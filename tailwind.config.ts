import type { Config } from 'tailwindcss'
import fs from 'node:fs'
import catalystPlugin from './tailwind-plugin'

const loadDesignSystem = (): any => {
  try {
    const raw = fs.readFileSync('./generated/design-system.json', 'utf-8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const designSystem = loadDesignSystem()

const spacingScale = (() => {
  const values = designSystem?.tokens?.spacing?.values
  if (!Array.isArray(values)) {
    return null
  }

  const unit = designSystem?.tokens?.spacing?.unit ?? 'px'
  const entries = values.reduce<Record<string, string>>((acc, entry) => {
    if (typeof entry?.value !== 'number') {
      return acc
    }

    let baseName: string
    if (typeof entry.name === 'string' && entry.name.trim().length > 0) {
      baseName = entry.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    } else {
      baseName = 'step-' + entry.step
    }

    acc['ds-' + baseName] = String(entry.value) + unit
    return acc
  }, {})

  return Object.keys(entries).length > 0 ? entries : null
})()

const radiusScale = (() => {
  const values = designSystem?.tokens?.radii?.values
  if (!Array.isArray(values)) {
    return null
  }

  const unit = designSystem?.tokens?.radii?.unit ?? 'px'
  const entries = values.reduce<Record<string, string>>((acc, entry) => {
    if (typeof entry?.value !== 'number') {
      return acc
    }

    let baseName: string
    if (typeof entry.name === 'string' && entry.name.trim().length > 0) {
      baseName = entry.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    } else {
      baseName = 'step-' + entry.step
    }

    acc['ds-' + baseName] = String(entry.value) + unit
    return acc
  }, {})

  return Object.keys(entries).length > 0 ? entries : null
})()

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './generated/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        // shadcn/ui standard color configuration
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        }
      },
      ...(spacingScale ? { spacing: spacingScale } : {}),
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) * 0.75)',
        sm: 'calc(var(--radius) * 0.5)',
        xs: 'calc(var(--radius) * 0.25)',
        ...(radiusScale ?? {})
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out'
      }
    },
  },
  plugins: [require('tailwindcss-animate'), catalystPlugin],
  safelist: [
    { pattern: /^ds-(?:spacing|gap|space-[xy]|p[trblxy]?|m[trblxy]?)-(?:xxs|xs|sm|md|lg|xl|2xl|3xl)$/ },
    { pattern: /^ds-heading-[1-6]$/ },
    { pattern: /^ds-body-(?:xs|sm|md|lg|xl)$/ }
  ],
}

export default config
