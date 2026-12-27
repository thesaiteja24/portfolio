import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  // Copied from the Aceternity library; kept as published so it can be updated.
  { ignores: ["src/components/ui/**"] },
];

export default config;
