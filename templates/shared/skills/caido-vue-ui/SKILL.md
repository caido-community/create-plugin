---
name: caido-vue-ui
description: UI and component conventions for Caido frontend plugins built with Vue and PrimeVue — component folder structure, `<script setup lang="ts">`, PrimeVue component usage, theming with Caido design tokens, Splitter/Card layout patterns, DataTable usage, and Font Awesome icons. Use when creating or editing .vue components or styling the plugin UI.
---

# Caido Vue UI

## Components

1. Use PrimeVue components for all UI components.
2. Use `<script setup lang="ts">` for all components.

### Structure

Use the following layout for every component to keep imports and growth consistent:

```text
ComponentName/
  ├─ index.ts           # Re-export (single public entry)
  ├─ Container.vue      # Main component implementation
  ├─ useForm.ts         # Optional: composable when logic grows (e.g. forms)
  └─ DependentComponent.vue
```

ComponentName/index.ts

```ts
export { default as ComponentName } from "./Container.vue";
```

When a child piece becomes complex or needs its own hook, use the same pattern as the parent:

```text
ComponentName/
  └─ DependentComponent/
       ├─ index.ts
       └─ Container.vue
```

## UI Style Guidelines

### PrimeVue

- Prefer to use PrimeVue components where possible.
- `@caido/primevue` styles the components with Caido's design tokens, so they follow the active Caido theme, light or dark.
- For neutral buttons use `severity="contrast"`. `secondary` renders in the theme's accent colour.

### General Theme

- Styling uses Tailwind 4 with `@caido/tokens`. Never hardcode colours or assume dark mode: every colour comes from a semantic token, so the plugin follows the user's theme.
- Name the job, not the shade. The `design/*` lint rules reject stock colours (`text-red-500`), surface ramp steps (`bg-surface-800`) and arbitrary values (`text-[11px]`).
- Common tokens:
  - Surfaces: `bg-surface-page`, `bg-surface-raised`, `bg-surface-subtle`, `bg-surface-hover`, `bg-surface-selected`, and `bg-surface-info/warn/danger/success` for tinted boxes.
  - Text: `text-fg-default`, `text-fg-strong`, `text-fg-muted`, `text-fg-subtle`, and `text-fg-info/warn/danger/success`.
  - Borders: `border-line-subtle`, `border-line-default`, `border-line-strong`, and `border-line-info/warn/danger/success`.
  - Fills for dots and chips: `bg-fill-success/warn/danger/neutral`.
  - Type: `text-caption`, `text-body`, `text-heading`, `text-title`, with `font-medium` or `font-bold`.
- In CSS or CodeMirror themes, use the variables directly, e.g. `var(--color-fg-muted)` or `var(--color-syntax-string)`.
- Plugin CSS is not prefixed automatically, so it applies to all of Caido. Prefix every custom class and `@keyframes` name with the plugin name (e.g. `.my-plugin-shimmer`), never style bare elements (`button {}`) or Caido and PrimeVue classes, and don't use `!important` in custom CSS.
- Follow minimalistic color palette. AVOID using too much colors where possible.

### Layout & Components

- Often use PrimeVue `Splitter` and `SplitterPanel` for vertical or horizontal layout.
- Prefer to use `Card` PrimeVue components a lot, if needed add `h-full` to them via `pt` params.
- Remember to use `<template #content>` and other named slots (like `#header`, `#footer`) in Card and other PrimeVue components that support them.

Example:

```vue
<Card
  class="h-full"
  :pt="{
    body: { class: 'h-full p-0' },
    content: { class: 'h-full flex flex-col' },
  }"
>
  <template #content>
     ...
  </template #content>
</Card>
```

### Environment

- Keep in mind that we are building a plugin that's inside a Caido web app, we can modify frontend by adding sidebar pages using Caido Frontend SDK.
- Our plugin content is rendered within a dedicated window/panel that Caido provides for our sidebar page.
- The plugin UI should integrate seamlessly with Caido's existing interface and theming.

### Data Representation

- Prefer `DataTable` component for displaying structured data:
  * Put an actions column at the end (e.g. "Install" buttons).
- Empty states use friendly, minimal messages with icons.

### Icons

- Always use `fas fa-[...]` for icons. We don't support any other icon libraries.
