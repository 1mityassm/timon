/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  experimental: {
    // make sure the hero reference image is bundled into the
    // serverless function so /api/generate can fs.readFileSync it
    outputFileTracingIncludes: {
      '/api/generate': ['./public/hero.png', './public/timon-ref.jpg'],
    },
  },
};
module.exports = nextConfig;
