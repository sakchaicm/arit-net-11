import { describe, expect, it } from "vitest";
import { assertSafeTestDatabaseUrl } from "../helpers/db";

describe("test database safety check", () => {
  const production = "mysql://app:secret@db.example.ac.th:3306/arit_net_11";

  it("accepts a separate database whose name contains 'test'", () => {
    expect(() => assertSafeTestDatabaseUrl("mysql://app:secret@127.0.0.1:3306/arit_net_11_test", [production])).not.toThrow();
  });

  it("refuses a URL equal to DATABASE_URL", () => {
    const sameAsProd = "mysql://app:secret@127.0.0.1:3306/arit_test";
    expect(() => assertSafeTestDatabaseUrl(sameAsProd, [sameAsProd])).toThrow(/DATABASE_URL/);
  });

  it("refuses the same host, port and database as DATABASE_URL even with other credentials", () => {
    expect(() =>
      assertSafeTestDatabaseUrl("mysql://other:pw@127.0.0.1/arit_test", ["mysql://app:secret@127.0.0.1:3306/arit_test"]),
    ).toThrow(/DATABASE_URL/);
  });

  it("refuses a database name without 'test'", () => {
    expect(() => assertSafeTestDatabaseUrl("mysql://app:secret@127.0.0.1:3306/arit_net_11", [])).toThrow(/test/);
  });

  it("refuses a URL with no database name", () => {
    expect(() => assertSafeTestDatabaseUrl("mysql://app:secret@127.0.0.1:3306/", [])).toThrow(/database name/);
  });

  it("never echoes the credentials in its error message", () => {
    try {
      assertSafeTestDatabaseUrl("mysql://app:s3cr3t@127.0.0.1:3306/arit_net_11", []);
    } catch (error) {
      expect(String(error)).not.toContain("s3cr3t");
      return;
    }
    throw new Error("expected a refusal");
  });
});
