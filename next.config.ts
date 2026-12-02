import type { NextConfig } from "next";

// Fully static site: `npm run build` emits a self-contained `out/` folder
// that any static host (Vercel, Netlify, GitHub Pages, Nginx) can serve.
// Cache Components / Partial Prefetching are not supported with static
// export, and a single-page portfolio doesn't need them.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
