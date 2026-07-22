import crypto from "crypto";
import fsPromises from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

import {
  type ScaffoldConfig,
  type WorkflowKind,
} from "./types";

const WORKFLOW_TEMPLATE_NAME = "Workflow Script";
const WORKFLOW_TEMPLATE_DESCRIPTION =
  "Workflow script project template for Caido";
const WORKFLOW_SCRIPT_NODE_NAME = "Workflow Script";

export const scaffold = async (config: ScaffoldConfig) => {
  const templatePath = getTemplatePath(config);
  const destinationPath = getDestinationPath(config);

  console.log(`[*] Creating template in ${destinationPath}`);
  await fsPromises.cp(templatePath, destinationPath, {
    recursive: true,
    errorOnExist: true,
  });

  if (config.projectKind === "workflow-script") {
    await updateWorkflowScriptTemplate(destinationPath, config);
    await finalizeWorkflowScriptTemplate(destinationPath, config.workflowKind);
  } else {
    await updatePluginPackageTemplate(destinationPath, config);
    await copySharedCursorRules(destinationPath);
  }

  console.log(`[*] Template created in ${destinationPath}`);
  printPostScaffoldInstructions(config, destinationPath);
};

const getTemplatePath = (config: ScaffoldConfig) => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const templateDir = path.join(__dirname, "../", "templates");

  if (config.projectKind === "workflow-script") {
    return path.join(templateDir, "workflow-script");
  }

  if (config.frontend) {
    return path.join(templateDir, "frontend-vue");
  }

  return path.join(templateDir, "no-frontend");
};

const getDestinationPath = (config: ScaffoldConfig) => {
  const sanitizedPackageName = config.packageName.replace(
    /[^a-zA-Z0-9_-]/g,
    "-",
  );
  return path.join(process.cwd(), sanitizedPackageName);
};

export const toPluginId = (packageName: string) => {
  return packageName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

const getPluginTemplateId = (config: Extract<ScaffoldConfig, { projectKind: "plugin-package" }>) => {
  return config.frontend ? "frontend-vue" : "no-frontend";
};

const getPluginTemplateName = (config: Extract<ScaffoldConfig, { projectKind: "plugin-package" }>) => {
  return config.frontend ? "Frontend Vue" : "No Frontend";
};

export const updatePluginPackageTemplate = async (
  destinationPath: string,
  config: Extract<ScaffoldConfig, { projectKind: "plugin-package" }>,
) => {
  const pluginId = toPluginId(config.packageName);
  const templateId = getPluginTemplateId(config);
  const templateName = getPluginTemplateName(config);

  const configPath = path.join(destinationPath, "caido.config.ts");
  let configContent = await fsPromises.readFile(configPath, "utf-8");
  configContent = configContent.replaceAll(`"${templateId}"`, `"${pluginId}"`);
  configContent = configContent.replaceAll(
    `"${templateName}"`,
    `"${config.packageName}"`,
  );
  await fsPromises.writeFile(configPath, configContent);

  await updatePackageJsonName(destinationPath, pluginId);
};

export const updateWorkflowScriptTemplate = async (
  destinationPath: string,
  config: Extract<ScaffoldConfig, { projectKind: "workflow-script" }>,
) => {
  const pluginId = toPluginId(config.packageName);
  const workflowId = crypto.randomUUID();
  const description = `Workflow script: ${config.packageName}`;

  await updatePackageJsonName(destinationPath, pluginId);

  const templatePath = path.join(
    destinationPath,
    `workflow.template.${config.workflowKind}.json`,
  );
  let workflowTemplate = await fsPromises.readFile(templatePath, "utf-8");
  workflowTemplate = workflowTemplate
    .replaceAll(WORKFLOW_TEMPLATE_NAME, config.packageName)
    .replaceAll(WORKFLOW_TEMPLATE_DESCRIPTION, description)
    .replaceAll(WORKFLOW_SCRIPT_NODE_NAME, config.packageName)
    .replaceAll("__WORKFLOW_ID__", workflowId);

  await fsPromises.writeFile(
    path.join(destinationPath, "workflow.template.json"),
    workflowTemplate,
  );
};

export const finalizeWorkflowScriptTemplate = async (
  destinationPath: string,
  workflowKind: WorkflowKind,
) => {
  const workflowKinds: WorkflowKind[] = ["passive", "active", "convert"];

  await Promise.all(
    workflowKinds.map((kind) =>
      fsPromises.rm(
        path.join(destinationPath, `workflow.template.${kind}.json`),
        { force: true },
      ),
    ),
  );

  const entrySourcePath = path.join(
    destinationPath,
    `src/index.${workflowKind}.ts`,
  );
  const entryDestinationPath = path.join(destinationPath, "src/index.ts");
  await fsPromises.copyFile(entrySourcePath, entryDestinationPath);

  await Promise.all(
    workflowKinds.map((kind) =>
      fsPromises.rm(path.join(destinationPath, `src/index.${kind}.ts`), {
        force: true,
      }),
    ),
  );
};

/** @deprecated Use updatePluginPackageTemplate or updateWorkflowScriptTemplate */
export const updateTemplateValues = updatePluginPackageTemplate;

const updatePackageJsonName = async (
  destinationPath: string,
  packageName: string,
) => {
  const packageJsonPath = path.join(destinationPath, "package.json");
  const packageJsonContent = await fsPromises.readFile(packageJsonPath, "utf-8");
  const packageJson = JSON.parse(packageJsonContent);
  packageJson.name = packageName;
  await fsPromises.writeFile(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n",
  );
};

const printPostScaffoldInstructions = (
  config: ScaffoldConfig,
  destinationPath: string,
) => {
  console.log(`[*] Run the following commands to get started:`);
  console.log(`[*] - cd ${destinationPath}`);
  console.log(`[*] - pnpm install`);
  console.log(`[*] - pnpm build`);

  if (config.projectKind === "workflow-script") {
    console.log(`[*] Import dist/workflow.json in Caido`);
    return;
  }

  console.log(
    `[*] This will generate a "dist/plugin_package.zip" file ready to be installed in Caido`,
  );
};

const getSharedCursorRulesPath = () => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  return path.join(__dirname, "../", "templates", "shared", "cursor-rules");
};

const copySharedCursorRules = async (destinationPath: string) => {
  const sharedRulesSource = getSharedCursorRulesPath();
  try {
    await fsPromises.access(sharedRulesSource);
  } catch {
    return;
  }

  const rulesDestination = path.join(destinationPath, ".cursor", "rules");
  await fsPromises.mkdir(rulesDestination, { recursive: true });
  await fsPromises.cp(sharedRulesSource, rulesDestination, {
    recursive: true,
    errorOnExist: false,
  });
};
