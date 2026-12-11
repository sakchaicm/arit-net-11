import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";

describe("sitemap", () => {
  it("lists the public pages except the noindex /login", () => {
    const paths = sitemap().map(({ url }) => new URL(url).pathname);
    expect(paths).toEqual(["/", "/about", "/schedule", "/speakers", "/venue", "/sponsors", "/privacy", "/registration"]);
    expect(paths).not.toContain("/login");
  });
});
