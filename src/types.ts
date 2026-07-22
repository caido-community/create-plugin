export type ProjectKind = "plugin-package" | "workflow-script";

export type WorkflowKind = "passive" | "active" | "convert";

type PluginPackageScaffoldConfig = {
  projectKind: "plugin-package";
  packageName: string;
  frontend?: {
    framework: "vue" | "none";
  };
};

type WorkflowScriptScaffoldConfig = {
  projectKind: "workflow-script";
  packageName: string;
  workflowKind: WorkflowKind;
};

export type ScaffoldConfig =
  | PluginPackageScaffoldConfig
  | WorkflowScriptScaffoldConfig;
