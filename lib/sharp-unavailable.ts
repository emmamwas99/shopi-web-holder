/**
 * Stand-in for `sharp` in the Cloudflare Workers build (see next.config.ts).
 *
 * sharp is a native Node addon and can't be bundled into a Worker. Every
 * caller already treats it as best-effort inside try/catch (share cards fall
 * back to PNG output or to the card without a photo), so throwing here routes
 * them onto those fallbacks.
 */
export default function sharp(): never {
  throw new Error("sharp is not available on Cloudflare Workers");
}
