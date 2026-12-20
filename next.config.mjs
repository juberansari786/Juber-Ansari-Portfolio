const nextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: { qualities: [75, 85, 90], formats: ['image/webp'] },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "base-uri 'self'; frame-ancestors 'none'; form-action 'self' mailto:" },
      ],
    }]
  },
}
export default nextConfig
