import widths from './scripts/image-widths.json' with { type: 'json' }

/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ['@prisma/adapter-pg', 'pg', 'bcryptjs'],
    typescript: {
        ignoreBuildErrors: true,
    },
    reactStrictMode: true,
    compress: true,
    poweredByHeader: false,
    // Las fotos se sirven ya optimizadas (scripts/build-images.mjs), sin el optimizador de Vercel.
    images: {
        loader: 'custom',
        loaderFile: './lib/image-loader.ts',
        deviceSizes: widths.filter((w) => w >= 640),
        imageSizes: widths.filter((w) => w < 640),
    },
    async headers() {
        return [{ source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] }]
    },
}

export default nextConfig
