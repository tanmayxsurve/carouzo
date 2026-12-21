import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

export type CloudflareBindings = {
  DB?: D1Database;
  UPLOADS?: R2Bucket;
};

/**
 * Returns the Workers bindings (D1 + R2). Works in production on Cloudflare and
 * locally in `next dev` via initOpenNextCloudflareForDev() in next.config.ts.
 */
export async function getBindings(): Promise<CloudflareBindings> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const bindings = env as unknown as CloudflareBindings;
    return { DB: bindings.DB, UPLOADS: bindings.UPLOADS };
  } catch (err) {
    console.error("Cloudflare bindings unavailable:", err);
    return {};
  }
}
