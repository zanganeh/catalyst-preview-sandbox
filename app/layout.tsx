import type { Metadata } from 'next'
import './globals.css'
import { cn } from '@/lib/utils'



export const metadata: Metadata = {
  title: 'Rch',
  description: 'Imported from https://www.rch.org.au/'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={cn('min-h-screen bg-background text-foreground')}>
        {children}
      </body>
    </html>
  )
}
