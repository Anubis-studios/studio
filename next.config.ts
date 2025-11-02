import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  env: {
    NEXT_PUBLIC_PRICE_ID_STARTER_PACK: process.env.PRICE_ID_STARTER_PACK,
    NEXT_PUBLIC_PRICE_ID_CREATOR_BUNDLE: process.env.PRICE_ID_CREATOR_BUNDLE,
    NEXT_PUBLIC_PRICE_ID_AGENCY_POWER: process.env.PRICE_ID_AGENCY_POWER,
    NEXT_PUBLIC_PRICE_ID_PRO_PACK: process.env.PRICE_ID_PRO_PACK,
    NEXT_PUBLIC_PRICE_ID_STUDIO_PLAN: process.env.PRICE_ID_STUDIO_PLAN,
  }
};

export default nextConfig;
