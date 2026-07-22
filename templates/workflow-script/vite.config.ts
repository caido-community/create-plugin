import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      name: "workflow-script",
      fileName: () => "script.js",
      formats: ["es"],
    },
    outDir: "dist",
    rollupOptions: {
      external: [/caido:.+/],
      output: {
        manualChunks: undefined,
      },
      plugins: [
        {
          name: "render-workflow",
          generateBundle: async function generateBundle(_options, bundle) {
            const script = bundle["script.js"];
            if (script && script.type === "chunk") {
              const templatePath = path.resolve(
                __dirname,
                "workflow.template.json",
              );
              const template = await fs.promises.readFile(
                templatePath,
                "utf-8",
              );
              const workflow = template.replace(
                '"[REPLACE_SCRIPT]"',
                JSON.stringify(script.code),
              );
              this.emitFile({
                fileName: "workflow.json",
                source: workflow,
                type: "asset",
              });
            }
          },
        },
        {
          name: "banner",
          banner: async function generateBanner() {
            const packageJsonPath = path.resolve(__dirname, "package.json");
            const packageJson = JSON.parse(
              await fs.promises.readFile(packageJsonPath, "utf-8"),
            );
            return `/** \n * @preserve\n * Bundle of '${packageJson.name}'\n * Generated: ${new Date().toISOString()}\n * Version: ${packageJson.version}\n**/`;
          },
        },
      ],
    },
  },
});
