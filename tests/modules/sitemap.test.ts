import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";

describe("sitemap", () => {
  it("includes information pages and excludes login and registration lookups", () => {
    const paths = sitemap().map(({ url }) => new URL(url).pathname);
    expect(paths).toEqual(["/", "/about", "/schedule", "/speakers", "/venue", "/sponsors", "/contact", "/documents", "/privacy", "/registration"]);
    expect(paths).not.toContain("/login");
    expect(paths).not.toContain("/participants");
  });
});
