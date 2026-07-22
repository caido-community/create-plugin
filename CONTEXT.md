# Create Plugin

Scaffolds starter projects for Caido extension development. Today that means plugin packages and workflow script projects; eventually a single project may include both.

## Language

**Plugin package**:
An installable Caido extension built with `caido-dev`, packaged as `plugin_package.zip`.
_Avoid_: Plugin, package

**Workflow script project**:
A standalone TypeScript project that bundles a JS node script for a Caido workflow, optionally producing an importable `workflow.json`.
_Avoid_: Workflow template, workflow starter kit

**Project kind**:
The top-level category of project the CLI scaffolds — plugin package or workflow script project.
_Avoid_: Template type, project type

**CLI**:
The interactive `create-plugin` command that asks for a project kind (`Plugin package` or `Workflow script`), then scaffolds the matching template.
_Avoid_: Scaffolder, initializer

## Workflow script projects

**Workflow kind**:
One of Caido's three workflow categories — passive, active, or convert — each with its own trigger and end nodes.
_Avoid_: Workflow type, mode

**Passive workflow**:
Runs automatically in the background when intercept conditions are met; input is a request or response.
_Avoid_: Background workflow

**Active workflow**:
Runs when the user manually triggers it on a request/response (e.g. from HTTP History).
_Avoid_: Manual workflow

**Convert workflow**:
Runs on user-supplied bytes; input and output are raw data (encode, decode, transform).
_Avoid_: Transformation workflow

**Workflow template**:
The `workflow.template.json` file checked into the project; the build injects bundled script code at `[REPLACE_SCRIPT]`.
_Avoid_: Workflow JSON, workflow definition

**Intercept trigger**:
The passive workflow node that starts execution — either on intercept request or on intercept response.
_Avoid_: Trigger node, start node

**Workflow name**:
The display name of the workflow in Caido, set from the CLI project name prompt and written to `workflow.template.json`.
_Avoid_: Project name, package name

**Scaffold**:
The process of copying a template directory and replacing placeholders with values from the CLI prompts.
_Avoid_: Generate, init

**Entry script**:
The `run()` function in `src/index.ts` that Vite bundles into the workflow JS node.
_Avoid_: Script, handler, callback

**Combined project**:
A single repository that contains both a plugin package and one or more workflow script projects. Not in scope for the initial workflow template; layout will be decided when that feature is scoped.
_Avoid_: Hybrid project, full-stack plugin

**Build output**:
The files produced by `pnpm build` — primarily `dist/workflow.json` for import into Caido, with `dist/script.js` as a manual fallback.
_Avoid_: Dist artifacts, bundle

**Workflow SDK**:
The `@caido/sdk-workflow` package, pinned to an exact version in the template; users should match it to their Caido installation version.
_Avoid_: SDK, workflow package
