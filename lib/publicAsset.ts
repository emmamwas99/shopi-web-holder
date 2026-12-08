import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { siteConfig } from "@/config/site";

/**
 * Bytes of a file in `public/`, for share-image (next/og) routes.
 *
 * On a Node server (next dev, next start, the build's prerender step) the file
 * is on disk. On Cloudflare Workers it isn't: `public/` is uploaded as static
 * assets, and the Worker's virtual filesystem has no copy of it, so the read
 * throws ENOENT. Fall back to fetching the same file from the site, where the
 * assets layer serves it without invoking the Worker.
 */
export async function publicAsset(path: string): Promise<Buffer> {
  const relative = path.replace(/^\/+/, "");
  try {
    return await readFile(join(process.cwd(), "public", relative));
  } catch {
    const res = await fetch(new URL(`/${relative}`, siteConfig.url));
    if (!res.ok) {
      throw new Error(`publicAsset: ${relative} → HTTP ${res.status}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }
}
