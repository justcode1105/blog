"use strict";

import { buildLegacyTheme, defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { StudioIcon } from "./sanity/components/StudioIcon";

const studioTheme = buildLegacyTheme({
  "--black": "#0f172a",
  "--brand-primary": "#2563eb",
  "--component-bg": "#ffffff",
  "--component-text-color": "#0f172a",
  "--default-button-primary-color": "#2563eb",
  "--default-button-danger-color": "#dc2626",
  "--default-button-success-color": "#16a34a",
  "--default-button-warning-color": "#d97706",
  "--focus-color": "#2563eb",
  "--gray": "#94a3b8",
  "--gray-base": "#94a3b8",
  "--main-navigation-color": "#0f172a",
  "--main-navigation-color--inverted": "#ffffff",
  "--state-info-color": "#2563eb",
  "--state-success-color": "#16a34a",
  "--state-warning-color": "#d97706",
  "--state-danger-color": "#dc2626",
  "--font-family-base": "var(--font-geist-sans)",
  "--font-family-monospace": "var(--font-geist-mono)",
});

export default defineConfig({
  name: "the-devblog",
  title: "The DevBlog",
  projectId,
  dataset,
  apiVersion,
  basePath: "/studio",
  icon: StudioIcon,
  theme: studioTheme,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
