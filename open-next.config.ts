// Cloudflare Workers build (OpenNext). See docs/cloudflare-hosting.md.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";

export default defineCloudflareConfig({
  // ISR pages (listings, videos, profiles, blog) are cached in R2.
  incrementalCache: r2IncrementalCache,
  // Time-based revalidation runs through a Durable Object queue, so a stale
  // page is regenerated once in the background instead of on every hit.
  queue: doQueue,
  // No tag cache: the app never calls revalidateTag/revalidatePath.
});
