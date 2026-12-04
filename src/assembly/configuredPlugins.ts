import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Plugin, PluginManifest } from "../api/index.js";
import type { PluginActivationRequest } from "../core/plugins/PluginActivationManager.js";

interface ConfigEntry {
  module: string;
  enabled?: boolean;
  options?: unknown;
}

export type ConfiguredPlugin = PluginActivationRequest | { error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEntry(value: unknown): value is ConfigEntry {
  return isRecord(value)
    && typeof value.module === "string" && value.module.trim() !== ""
    && (!("enabled" in value) || typeof value.enabled === "boolean");
}

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

function parseManifest(path: string): PluginManifest {
  const value = readJson(path);
  if (!isRecord(value) || typeof value.name !== "string" || !value.name.trim()) {
    throw new Error("invalid plugin package.json name");
  }
  if (value.contributes !== undefined) {
    if (!isRecord(value.contributes) || Object.entries(value.contributes).some(([category, names]) =>
      !["shapes", "commands", "decorators", "attributes"].includes(category)
      || !Array.isArray(names) || names.some((name) => typeof name !== "string" || !name.trim()),
    )) {
      throw new Error("invalid plugin package.json contributes");
    }
  }
  return value as unknown as PluginManifest;
}

function hasCode(error: unknown, code: string): boolean {
  return isRecord(error) && error.code === code;
}

function nearestManifest(entry: string): PluginManifest {
  let directory = dirname(entry);
  while (true) {
    try {
      return parseManifest(join(directory, "package.json"));
    } catch (error) {
      if (!hasCode(error, "ENOENT")) throw error;
      const parent = dirname(directory);
      if (parent === directory) throw new Error("plugin package.json not found");
      directory = parent;
    }
  }
}

function resolvePackageManifest(requireFromConfig: NodeJS.Require, module: string): string | undefined {
  try {
    return requireFromConfig.resolve(module + "/package.json");
  } catch (error) {
    if (hasCode(error, "MODULE_NOT_FOUND") || hasCode(error, "ERR_PACKAGE_PATH_NOT_EXPORTED")) {
      return undefined;
    }
    throw error;
  }
}

async function prepare(entry: ConfigEntry, requireFromConfig: NodeJS.Require): Promise<ConfiguredPlugin> {
  let name = entry.module;
  try {
    const manifestPath = resolvePackageManifest(requireFromConfig, entry.module);
    const declared = manifestPath === undefined ? undefined : parseManifest(manifestPath);
    name = declared?.name ?? name;

    let target: string;
    try {
      target = requireFromConfig.resolve(entry.module);
    } catch (error) {
      if (!declared && hasCode(error, "MODULE_NOT_FOUND")) {
        return { error: "error: plugin not found: " + entry.module };
      }
      throw error;
    }

    const manifest = declared ?? nearestManifest(target);
    name = manifest.name;
    const loaded: { default?: unknown } = await import(pathToFileURL(target).href);
    if (!("default" in loaded)) {
      return { error: "error: plugin has no default export: " + entry.module };
    }
    if (!isRecord(loaded.default) || typeof loaded.default.activate !== "function") {
      throw new Error("default export must provide activate()");
    }
    return { plugin: loaded.default as unknown as Plugin, manifest, options: entry.options };
  } catch (error) {
    const reason = error instanceof Error ? error.message.replace(/\s*\r?\n\s*/g, " ") : String(error);
    return { error: "error: plugin failed to activate: " + name + " (" + reason + ")" };
  }
}

export async function* configuredPlugins(path: string): AsyncGenerator<ConfiguredPlugin> {
  let entries: ConfigEntry[];
  const absolute = resolve(path);
  try {
    const config = readJson(absolute);
    if (!isRecord(config) || !Array.isArray(config.plugins) || !config.plugins.every(isEntry)) {
      throw new Error("invalid structure");
    }
    entries = config.plugins;
  } catch {
    yield { error: "error: invalid plugin config" };
    return;
  }
  const requireFromConfig = createRequire(absolute);
  for (const entry of entries) {
    if (entry.enabled !== false) yield await prepare(entry, requireFromConfig);
  }
}
