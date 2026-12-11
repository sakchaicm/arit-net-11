import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertBaselineVersion, openMigrationConnection, safeErrorMessage } from "@/modules/db/migrations";

const root = path.resolve(__dirname, "../..");
const password = "Sup3rSecret";
const malformed = `mysql://user:${password}@bad host:3306/db`;

function runScript(script: string, url: string) {
  const result = spawnSync(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", path.join(root, script), "--url", url],
    { cwd: root, encoding: "utf8", timeout: 30_000, env: { ...process.env, DATABASE_URL: "" } },
  );
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

describe("connection errors never reveal the connection string", () => {
  it("openMigrationConnection rejects a malformed URL with a generic message", async () => {
    const error = await openMigrationConnection(malformed).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(Error);
    expect(String((error as Error).message)).toMatch(/not a valid mysql:\/\/ URL/);
    expect(JSON.stringify(error, Object.getOwnPropertyNames(error))).not.toContain(password);
  });

  it("safeErrorMessage redacts the URL and the (encoded or decoded) password", () => {
    const url = "mysql://user:p%40ss%3Aword@db.example:3306/app";
    const message = safeErrorMessage(new Error(`failed for ${url} with p@ss:word and p%40ss%3Aword`), url);
    expect(message).not.toContain("p@ss:word");
    expect(message).not.toContain("p%40ss%3Aword");
    expect(message).not.toContain(url);
  });

  it.each(["scripts/db-migrate.ts", "scripts/db-seed.ts", "scripts/db-report.ts"])(
    "%s exits 1 without printing the password for a malformed URL",
    (script) => {
      const { status, output } = runScript(script, malformed);
      expect(status).toBe(1);
      expect(output).not.toContain(password);
      expect(output).toMatch(/not a valid mysql:\/\/ URL/);
    },
  );

  it("db-migrate exits 1 without printing the password when the server is unreachable", () => {
    const { status, output } = runScript("scripts/db-migrate.ts", `mysql://user:${password}@127.0.0.1:1/nothing_test`);
    expect(status).toBe(1);
    expect(output).not.toContain(password);
  });
});

describe("--baseline", () => {
  it("accepts only 001", () => {
    expect(() => assertBaselineVersion("001")).not.toThrow();
    expect(() => assertBaselineVersion("002")).toThrow(/only 001/);
    expect(() => assertBaselineVersion("1")).toThrow(/only 001/);
  });
});
