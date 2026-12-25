import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [".next/**", "node_modules/**", ".npm-cache/**", ".playwright-browsers/**", "playwright-report/**", "test-results/**", "private/**", "visual-qa/**"],
  },
];

export default config;
