/** Shared argument/env handling for the db:* scripts. Never prints the URL. */
import { existsSync } from "node:fs";

export function optionValue(args: string[], name: string) {
  const index = args.findIndex((arg) => arg === name || arg.startsWith(`${name}=`));
  if (index === -1) return undefined;
  const arg = args[index];
  return arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : args[index + 1];
}

/** `--url` wins; otherwise DATABASE_URL from the environment, then `.env.local`, then `.env`. */
export function databaseUrlFromArgs(args: string[]) {
  const fromArgs = optionValue(args, "--url");
  if (fromArgs) return fromArgs;
  // loadEnvFile never overrides a variable that is already set, so the first file wins.
  for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set (environment, .env.local or .env), and no --url was given");
    process.exit(1);
  }
  return url;
}
