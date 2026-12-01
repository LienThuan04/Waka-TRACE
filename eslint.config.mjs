import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "graphify-out/**",
    "next-env.d.ts",
    ".npm-cache/**",
    ".pnpm-store/**",
    ".verification/**",
    ".open-next/**",
    ".wrangler/**",
    ".dev.var*",
    "cloudflare-env.d.ts",
  ]),
  {
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
]);
