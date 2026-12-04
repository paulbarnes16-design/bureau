import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    // The statement analyser became the home page; the results page stays at /statement-analyser/results
    return [{ source: '/statement-analyser', destination: '/', permanent: true }]
  },
}

export default nextConfig
