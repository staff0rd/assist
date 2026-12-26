import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { firefoxPolicies } from "./firefoxPolicies";

export function writePoliciesFile(
	path: string,
	xpiUrl: string,
	webServer?: string,
): boolean {
	const current = existsSync(path)
		? (JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>)
		: {};
	const existing = (current.policies ?? {}) as Record<string, unknown>;
	const next = {
		...current,
		policies: firefoxPolicies(existing, xpiUrl, webServer),
	};
	const text = `${JSON.stringify(next, null, "\t")}\n`;
	if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
	return true;
}
