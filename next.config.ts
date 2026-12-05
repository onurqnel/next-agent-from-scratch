import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents ve partialPrefetching bilerek kapalı. Referans proje de kapalı;
  // route'larındaki `runtime` ve `dynamic` export'ları bu modda build'i kırar.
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
