import { confirm, input, select } from "@inquirer/prompts";

import { type ScaffoldConfig } from "./types";

const promptPackageName = async (message: string) => {
  return input({
    message,
    validate: (value) => {
      if (value.length === 0) {
        return "Name is required";
      }

      return true;
    },
  });
};

const promptPluginPackage = async (): Promise<ScaffoldConfig> => {
  const packageName = await promptPackageName(
    "What is the name of your plugin package?",
  );

  const hasFrontend = await confirm({
    message: "Will your plugin package customize the Caido UI?",
  });

  return {
    projectKind: "plugin-package",
    packageName,
    frontend: hasFrontend ? { framework: "vue" } : undefined,
  };
};

const promptWorkflowScript = async (): Promise<ScaffoldConfig> => {
  const packageName = await promptPackageName(
    "What is the name of your workflow script project?",
  );

  const workflowKind = await select({
    message: "What kind of workflow?",
    choices: [
      { name: "Passive", value: "passive" as const },
      { name: "Active", value: "active" as const },
      { name: "Convert", value: "convert" as const },
    ],
  });

  return {
    projectKind: "workflow-script",
    packageName,
    workflowKind,
  };
};

export const prompt = async (): Promise<ScaffoldConfig> => {
  const projectKind = await select({
    message: "What are you building?",
    choices: [
      { name: "Plugin package", value: "plugin-package" as const },
      { name: "Workflow script", value: "workflow-script" as const },
    ],
  });

  if (projectKind === "workflow-script") {
    return promptWorkflowScript();
  }

  return promptPluginPackage();
};
