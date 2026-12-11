import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  listMigrationFiles,
  migrationChecksum,
  migrationsDir,
  planMigrations,
} from "@/modules/db/migrations";

function tempDir(files: Record<string, string>) {
  const dir = mkdtempSync(path.join(tmpdir(), "arit-migrations-"));
  for (const [name, sql] of Object.entries(files)) writeFileSync(path.join(dir, name), sql);
  return dir;
}

describe("migration files", () => {
  it("are named NNN_*.sql and numbered 001, 002, 003… without gaps", () => {
    const files = listMigrationFiles(migrationsDir);
    expect(files.map(({ version }) => version)).toEqual(
      files.map((_, index) => String(index + 1).padStart(3, "0")),
    );
    expect(files.map(({ name }) => name)).toEqual(
      expect.arrayContaining(["001_registration.sql", "002_p0_event_master.sql", "003_registration_event_link.sql"]),
    );
    for (const file of files) expect(file.name).toMatch(/^\d{3}_[a-z0-9_]+\.sql$/);
  });

  it("rejects a .sql file that does not follow the naming rule", () => {
    const dir = tempDir({ "001_ok.sql": "SELECT 1;", "2_bad.sql": "SELECT 2;" });
    expect(() => listMigrationFiles(dir)).toThrow(/2_bad\.sql/);
  });

  it("rejects duplicate or missing version numbers", () => {
    expect(() => listMigrationFiles(tempDir({ "001_a.sql": "", "001_b.sql": "" }))).toThrow(/001/);
    expect(() => listMigrationFiles(tempDir({ "001_a.sql": "", "003_c.sql": "" }))).toThrow(/002/);
  });

  it("sorts by version, not by directory order", () => {
    const dir = tempDir({ "002_b.sql": "B", "001_a.sql": "A" });
    expect(listMigrationFiles(dir).map(({ name }) => name)).toEqual(["001_a.sql", "002_b.sql"]);
  });
});

describe("migrationChecksum", () => {
  it("is a SHA-256 hex digest of the file text", () => {
    expect(migrationChecksum("SELECT 1;\n")).toMatch(/^[0-9a-f]{64}$/);
    expect(migrationChecksum("SELECT 1;\n")).not.toBe(migrationChecksum("SELECT 2;\n"));
  });

  it("ignores CRLF vs LF and a UTF-8 BOM so a Windows checkout keeps the same checksum", () => {
    expect(migrationChecksum("﻿SELECT 1;\r\nSELECT 2;\r\n")).toBe(migrationChecksum("SELECT 1;\nSELECT 2;\n"));
  });
});

describe("planMigrations", () => {
  const files = [
    { version: "001", name: "001_a.sql", checksum: "a".repeat(64) },
    { version: "002", name: "002_b.sql", checksum: "b".repeat(64) },
  ];

  it("returns every file when nothing has been applied", () => {
    expect(planMigrations(files, []).map(({ version }) => version)).toEqual(["001", "002"]);
  });

  it("returns only files that are not applied yet", () => {
    expect(planMigrations(files, [{ version: "001", checksum: "a".repeat(64) }])).toEqual([files[1]]);
  });

  it("is empty when everything is applied (re-running is a no-op)", () => {
    expect(planMigrations(files, files.map(({ version, checksum }) => ({ version, checksum })))).toEqual([]);
  });

  it("refuses when an applied file's checksum changed", () => {
    expect(() => planMigrations(files, [{ version: "001", checksum: "c".repeat(64) }])).toThrow(
      /001_a\.sql.*checksum/i,
    );
  });

  it("refuses when an applied version has no file any more", () => {
    expect(() => planMigrations(files.slice(0, 1), files.map(({ version, checksum }) => ({ version, checksum })))).toThrow(
      /002/,
    );
  });
});
