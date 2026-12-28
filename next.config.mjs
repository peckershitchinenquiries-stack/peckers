const isDev = process.env.NODE_ENV === "development";

// Rules that are safe everywhere, including the Sanity Studio.
const baseCsp = [
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
];

// What the public pages may load. A new third-party script, embed or API has to
// be added here, otherwise the browser blocks it (see the browser console).
// 'unsafe-inline' is needed for the inline scripts that Next.js and the cookie
// consent setup in app/layout.jsx add to every page.
const siteCsp = [
  ...baseCsp,
  "default-src 'self'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  // Editors can link images and videos from any https host in Sanity.
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io https://cdn.sanity.io https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com https://*.google.co.uk",
  "frame-src 'self' https://www.google.com https://maps.google.com https://docs.google.com https://ehtazgziwtjqm5ww.public.blob.vercel-storage.com https://challenges.cloudflare.com https://www.googletagmanager.com https://td.doubleclick.net",
  "worker-src 'self' blob:",
];

const securityHeaders = [
  { key: "Content-Security-Policy", value: siteCsp.join("; ") },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  poweredByHeader: false,
  // With experimental.agentUpgrade, stops `next dev` writing an AGENTS.md here.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    optimizePackageImports: ["gsap", "react-icons", "lucide-react"],
  },
  images: {
    unoptimized: process.env.NODE_ENV === "development",
    qualities: [75, 80, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ehtazgziwtjqm5ww.public.blob.vercel-storage.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "**",
      },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Listed last so it replaces the public policy: the Studio is a full
        // editing app that needs far looser rules than the website.
        source: "/studio/:path*",
        headers: [
          { key: "Content-Security-Policy", value: baseCsp.join("; ") },
        ],
      },
    ];
  },
};

export default nextConfig;
