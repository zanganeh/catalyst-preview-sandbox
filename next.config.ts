import type { NextConfig } from 'next'
import path from 'node:path'

const config: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    externalDir: true,
  },
  webpack(config) {
    config.resolve = config.resolve ?? {}
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      'isomorphic-dompurify': path.resolve(__dirname, 'lib/runtime/shims/isomorphic-dompurify.ts')
    }
    return config
  },
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.pixabay.com', pathname: '/**' },
      { protocol: 'https', hostname: 'images.pexels.com', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      { protocol: 'https', hostname: 'picsum.photos', pathname: '/**' },
      { protocol: 'https', hostname: 'pixabay.com', pathname: '/**' },
      { protocol: 'https', hostname: 'placehold.co', pathname: '/**' },
      { protocol: 'https', hostname: 'qnkkfqdqjtzllohufcjs.supabase.co', pathname: '/**' },
      { protocol: 'https', hostname: 'shop.rch.org.au', pathname: '/**' },
      { protocol: 'https', hostname: 'via.placeholder.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.facebook.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.instagram.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.linkedin.com', pathname: '/**' },
      { protocol: 'https', hostname: 'www.rch.org.au', pathname: '/**' },
      { protocol: 'https', hostname: 'www.rchfoundation.org.au', pathname: '/**' },
      { protocol: 'https', hostname: 'www.youtube.com', pathname: '/**' }
    ],
  },
}

export default config
