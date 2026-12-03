/** @type {import('next').NextConfig} */

function publicUrl(value, fallback) {
  const raw = (value || '').trim();
  if (!raw) return fallback;

  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return fallback;
  }
}

const nextConfig = {
  reactStrictMode: true,
  env: {
    // Public fallbacks keep preview builds working before hosting environment
    // variables are configured. Production env values win.
    NEXT_PUBLIC_CONVEX_URL: publicUrl(
      process.env.NEXT_PUBLIC_CONVEX_URL,
      'https://befitting-frog-935.convex.cloud',
    ),
    NEXT_PUBLIC_SITE_URL: publicUrl(
      process.env.NEXT_PUBLIC_SITE_URL,
      'https://smart-nest-mu.vercel.app',
    ),
  },
  images: {
    // Product images already come from Cloudinary/Unsplash with size params.
    // Serving them directly avoids relying on the Next image proxy at runtime.
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'via.placeholder.com' },
    ],
  },
};

export default nextConfig;
