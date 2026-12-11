import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  // docs/design/html/_runtime is the vendored viewer of the design export, not project code.
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "docs/design/html/_runtime/**"]),
]);
