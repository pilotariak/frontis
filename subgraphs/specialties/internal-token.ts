import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Tells whether a request carries the gateway's internal token in its
 * `x-internal-token` header. Only the gateway sends it, through its service
 * bindings, so every other caller gets a 403.
 *
 * Both values are hashed with SHA-256 before `timingSafeEqual` compares them:
 * the two buffers then always have the same length, so the comparison takes
 * the same time whatever the header holds and does not leak the token's
 * length. A missing header or an unset token never matches, so a Worker
 * deployed without its secret refuses every request instead of accepting them.
 *
 * Each subgraph keeps its own copy of this file;
 * `subgraphs/internal-token.test.ts` checks every copy.
 */
export function hasInternalToken(request: Request, token: string | undefined): boolean {
  const presented = request.headers.get("x-internal-token");
  if (!token || presented === null) return false;
  return timingSafeEqual(sha256(presented), sha256(token));
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}
