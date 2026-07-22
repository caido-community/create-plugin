import fsPromises from "fs/promises";
import path from "path";
import os from "os";
import { describe, it, expect, beforeEach, afterEach } from "vitest";

import {
  toPluginId,
  updatePluginPackageTemplate,
  updateWorkflowScriptTemplate,
  finalizeWorkflowScriptTemplate,
} from "./scaffold";

describe("toPluginId", () => {
  it("converts a simple name to lowercase", () => {
    expect(toPluginId("MyPlugin")).toBe("myplugin");
  });

  it("converts spaces to hyphens", () => {
    expect(toPluginId("My Cool Scanner")).toBe("my-cool-scanner");
  });

  it("removes special characters", () => {
    expect(toPluginId("my@plugin!name")).toBe("my-plugin-name");
  });

  it("collapses consecutive hyphens", () => {
    expect(toPluginId("my---plugin")).toBe("my-plugin");
  });

  it("trims leading and trailing hyphens", () => {
    expect(toPluginId("--my-plugin--")).toBe("my-plugin");
  });

  it("handles mixed case with spaces and special characters", () => {
    expect(toPluginId("Amr Elsagaei's Plugin!")).toBe("amr-elsagaei-s-plugin");
  });

  it("preserves numbers", () => {
    expect(toPluginId("plugin123")).toBe("plugin123");
  });

  it("handles already valid ids", () => {
    expect(toPluginId("my-plugin")).toBe("my-plugin");
  });
});

describe("updatePluginPackageTemplate", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fsPromises.mkdtemp(path.join(os.tmpdir(), "scaffold-test-"));
  });

  afterEach(async () => {
    await fsPromises.rm(tmpDir, { recursive: true });
  });

  it("updates caido.config.ts and package.json for frontend-vue template", async () => {
    await fsPromises.writeFile(
      path.join(tmpDir, "caido.config.ts"),
      `const id = "frontend-vue";
export default defineConfig({
  id,
  name: "Frontend Vue",
});\n`,
    );
    await fsPromises.writeFile(
      path.join(tmpDir, "package.json"),
      JSON.stringify({ name: "frontend-vue", version: "0.0.0" }, null, 2) +
        "\n",
    );

    await updatePluginPackageTemplate(tmpDir, {
      projectKind: "plugin-package",
      packageName: "My Cool Scanner",
      frontend: { framework: "vue" },
    });

    const configContent = await fsPromises.readFile(
      path.join(tmpDir, "caido.config.ts"),
      "utf-8",
    );
    expect(configContent).toContain('"my-cool-scanner"');
    expect(configContent).toContain('"My Cool Scanner"');
    expect(configContent).not.toContain('"frontend-vue"');
    expect(configContent).not.toContain('"Frontend Vue"');

    const packageJson = JSON.parse(
      await fsPromises.readFile(path.join(tmpDir, "package.json"), "utf-8"),
    );
    expect(packageJson.name).toBe("my-cool-scanner");
  });

  it("updates caido.config.ts and package.json for no-frontend template", async () => {
    await fsPromises.writeFile(
      path.join(tmpDir, "caido.config.ts"),
      `export default defineConfig({
  id: "no-frontend",
  name: "No Frontend",
});\n`,
    );
    await fsPromises.writeFile(
      path.join(tmpDir, "package.json"),
      JSON.stringify({ name: "no-frontend", version: "0.0.0" }, null, 2) +
        "\n",
    );

    await updatePluginPackageTemplate(tmpDir, {
      projectKind: "plugin-package",
      packageName: "background-worker",
    });

    const configContent = await fsPromises.readFile(
      path.join(tmpDir, "caido.config.ts"),
      "utf-8",
    );
    expect(configContent).toContain('"background-worker"');
    expect(configContent).not.toContain('"no-frontend"');
    expect(configContent).not.toContain('"No Frontend"');

    const packageJson = JSON.parse(
      await fsPromises.readFile(path.join(tmpDir, "package.json"), "utf-8"),
    );
    expect(packageJson.name).toBe("background-worker");
  });

  it("preserves other package.json fields", async () => {
    const original = {
      name: "frontend-vue",
      version: "0.0.0",
      private: true,
      scripts: { build: "caido-dev build" },
    };
    await fsPromises.writeFile(
      path.join(tmpDir, "caido.config.ts"),
      `const id = "frontend-vue";\n`,
    );
    await fsPromises.writeFile(
      path.join(tmpDir, "package.json"),
      JSON.stringify(original, null, 2) + "\n",
    );

    await updatePluginPackageTemplate(tmpDir, {
      projectKind: "plugin-package",
      packageName: "test-plugin",
      frontend: { framework: "vue" },
    });

    const packageJson = JSON.parse(
      await fsPromises.readFile(path.join(tmpDir, "package.json"), "utf-8"),
    );
    expect(packageJson.name).toBe("test-plugin");
    expect(packageJson.version).toBe("0.0.0");
    expect(packageJson.private).toBe(true);
    expect(packageJson.scripts.build).toBe("caido-dev build");
  });
});

describe("updateWorkflowScriptTemplate", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fsPromises.mkdtemp(
      path.join(os.tmpdir(), "workflow-scaffold-test-"),
    );
    await fsPromises.mkdir(path.join(tmpDir, "src"), { recursive: true });
    await fsPromises.writeFile(
      path.join(tmpDir, "package.json"),
      JSON.stringify({ name: "workflow-script", version: "0.0.0" }, null, 2) +
        "\n",
    );
    await fsPromises.writeFile(
      path.join(tmpDir, "workflow.template.passive.json"),
      JSON.stringify(
        {
          description: "Workflow script project template for Caido",
          id: "__WORKFLOW_ID__",
          kind: "passive",
          name: "Workflow Script",
          graph: {
            nodes: [
              {
                alias: "workflow_script",
                name: "Workflow Script",
              },
            ],
          },
        },
        null,
        2,
      ) + "\n",
    );
  });

  afterEach(async () => {
    await fsPromises.rm(tmpDir, { recursive: true });
  });

  it("updates package.json and workflow.template.json for passive workflows", async () => {
    await updateWorkflowScriptTemplate(tmpDir, {
      projectKind: "workflow-script",
      packageName: "My Workflow",
      workflowKind: "passive",
    });

    const packageJson = JSON.parse(
      await fsPromises.readFile(path.join(tmpDir, "package.json"), "utf-8"),
    );
    expect(packageJson.name).toBe("my-workflow");

    const workflowTemplate = JSON.parse(
      await fsPromises.readFile(
        path.join(tmpDir, "workflow.template.json"),
        "utf-8",
      ),
    );
    expect(workflowTemplate.name).toBe("My Workflow");
    expect(workflowTemplate.description).toBe("Workflow script: My Workflow");
    expect(workflowTemplate.graph.nodes[0].name).toBe("My Workflow");
    expect(workflowTemplate.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
    expect(workflowTemplate.id).not.toBe("__WORKFLOW_ID__");
  });
});

describe("finalizeWorkflowScriptTemplate", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fsPromises.mkdtemp(
      path.join(os.tmpdir(), "workflow-finalize-test-"),
    );
    await fsPromises.mkdir(path.join(tmpDir, "src"), { recursive: true });

    for (const kind of ["passive", "active", "convert"] as const) {
      await fsPromises.writeFile(
        path.join(tmpDir, `workflow.template.${kind}.json`),
        `{ "kind": "${kind}" }\n`,
      );
      await fsPromises.writeFile(
        path.join(tmpDir, `src/index.${kind}.ts`),
        `export const kind = "${kind}";\n`,
      );
    }
  });

  afterEach(async () => {
    await fsPromises.rm(tmpDir, { recursive: true });
  });

  it("keeps only the selected workflow kind files", async () => {
    await finalizeWorkflowScriptTemplate(tmpDir, "active");

    await expect(
      fsPromises.access(path.join(tmpDir, "workflow.template.passive.json")),
    ).rejects.toThrow();
    await expect(
      fsPromises.access(path.join(tmpDir, "workflow.template.active.json")),
    ).rejects.toThrow();
    await expect(
      fsPromises.access(path.join(tmpDir, "workflow.template.convert.json")),
    ).rejects.toThrow();

    const indexContent = await fsPromises.readFile(
      path.join(tmpDir, "src/index.ts"),
      "utf-8",
    );
    expect(indexContent).toBe('export const kind = "active";\n');

    await expect(
      fsPromises.access(path.join(tmpDir, "src/index.passive.ts")),
    ).rejects.toThrow();
  });
});
