import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "coverage/**",
      "test-results/**",
      "playwright-report/**",
      ".lighthouseci/**",
      "next-env.d.ts",
      ".specify/**",
      ".agents/**",
      ".claude/**",
    ],
  },
];
export default config;
