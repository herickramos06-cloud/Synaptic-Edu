/** @type {import('next').NextConfig} */
const nextConfig = {
  // Paquetes del monorepo que se publican como TypeScript fuente.
  transpilePackages: ["@repo/content", "@repo/engine", "@repo/tutor", "@repo/ui"],
};

export default nextConfig;
