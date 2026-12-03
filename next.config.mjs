/** @type {import('next').NextConfig} */
const nextConfig = {
  /* Limit build workers so Render 512MB containers don't OOM */
  experimental: {
    cpus: 2,
  },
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
