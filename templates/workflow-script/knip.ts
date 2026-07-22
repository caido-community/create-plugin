import type { RawConfigurationOrFn } from "knip/dist/types/config.js";

const config: RawConfigurationOrFn = {
  entry: ["src/index.ts", "src/index.*.ts", "vite.config.ts", "eslint.config.mjs"],
  project: ["src/**/*.ts"],
  ignoreDependencies: ["@caido/sdk-workflow"],
};

export default config;
