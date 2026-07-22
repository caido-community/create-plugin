# Workflow Script

This template is a starting point for a Caido workflow JavaScript node script.

Check out the documentation on [workflows](https://docs.caido.io/concepts/workflows.html).

## Usage

1. `pnpm install`
2. Make modifications in `src/index.ts`
3. `pnpm build`
4. Import `dist/workflow.json` in Caido

If you edit the workflow graph in Caido instead, you can paste the contents of `dist/script.js` into the JavaScript node.

## Workflow template

If you have a stable workflow, download it from Caido and use it as a template. The build process injects the bundled script where you put the tag `[REPLACE_SCRIPT]` in `workflow.template.json`.

## SDK version

This project pins `@caido/sdk-workflow` to an exact version. Match it to your Caido installation version when upgrading.
