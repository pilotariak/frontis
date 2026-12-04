import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hasInternalToken as categories } from "./categories/internal-token";
import { hasInternalToken as clubs } from "./clubs/internal-token";
import { hasInternalToken as competitions } from "./competitions/internal-token";
import { hasInternalToken as echo } from "./echo/internal-token";
import { hasInternalToken as rankings } from "./rankings/internal-token";
import { hasInternalToken as results } from "./results/internal-token";
import { hasInternalToken as specialties } from "./specialties/internal-token";

const copies = { categories, clubs, competitions, echo, rankings, results, specialties };
const TOKEN = "s3cret-internal-token";

function request(token?: string): Request {
  const headers: Record<string, string> = token === undefined ? {} : { "x-internal-token": token };
  return new Request("http://subgraph/graphql", { method: "POST", headers });
}

describe.each(Object.entries(copies))("hasInternalToken (%s)", (_name, hasInternalToken) => {
  test("accepts the configured token", () => {
    expect(hasInternalToken(request(TOKEN), TOKEN)).toBe(true);
  });

  test("refuses another token of the same length", () => {
    expect(hasInternalToken(request(TOKEN.replace("s", "x")), TOKEN)).toBe(false);
  });

  test("refuses a token of another length", () => {
    expect(hasInternalToken(request(`${TOKEN}-longer`), TOKEN)).toBe(false);
    expect(hasInternalToken(request("short"), TOKEN)).toBe(false);
  });

  test("refuses a request without the header", () => {
    expect(hasInternalToken(request(), TOKEN)).toBe(false);
  });

  test("refuses an empty header", () => {
    expect(hasInternalToken(request(""), TOKEN)).toBe(false);
  });

  test("refuses every request when the token is not configured", () => {
    expect(hasInternalToken(request(TOKEN), undefined)).toBe(false);
    expect(hasInternalToken(request(""), "")).toBe(false);
    expect(hasInternalToken(request(), undefined)).toBe(false);
  });
});

test("every subgraph keeps an identical copy of internal-token.ts", () => {
  const read = (name: string) => readFileSync(join(import.meta.dir, name, "internal-token.ts"), "utf8");
  for (const name of Object.keys(copies)) expect(read(name)).toBe(read("echo"));
});
