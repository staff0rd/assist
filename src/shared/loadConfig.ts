import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { stringify as stringifyYaml } from "yaml";
import {
	findConfigUp,
	getGlobalConfigPath,
	loadConfigFrom,
	projectConfigPathFrom,
	projectConfigWritePathFrom,
} from "./loadConfigFrom";
import { loadRawYaml } from "./loadRawYaml";
import type { AssistConfig } from "./types";

export function getProjectRoot(): string {
	const found = findConfigUp(process.cwd());
	return found?.rootDir ?? process.cwd();
}

export function loadConfig(): AssistConfig {
	return loadConfigFrom(process.cwd());
}

export function loadProjectConfig(
	cwd: string = process.cwd(),
): Record<string, unknown> {
	return loadRawYaml(projectConfigPathFrom(cwd));
}

export function loadGlobalConfigRaw(
	globalConfigPath: string = getGlobalConfigPath(),
): Record<string, unknown> {
	return loadRawYaml(globalConfigPath);
}

export function saveGlobalConfig(
	config: Record<string, unknown>,
	globalConfigPath: string = getGlobalConfigPath(),
): void {
	writeFileSync(globalConfigPath, stringifyYaml(config, { lineWidth: 0 }));
}

export function saveConfig(
	config: Record<string, unknown>,
	cwd: string = process.cwd(),
): void {
	const configPath = projectConfigWritePathFrom(cwd);
	mkdirSync(dirname(configPath), { recursive: true });
	writeFileSync(configPath, stringifyYaml(config, { lineWidth: 0 }));
}
