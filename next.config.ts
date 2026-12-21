import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {};

// Exposes the local D1 / R2 bindings from wrangler.jsonc while running `next dev`.
initOpenNextCloudflareForDev();

export default nextConfig;
