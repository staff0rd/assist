import { isDeepStrictEqual } from "node:util";
import { firefoxPolicies, MANAGED_POLICIES } from "./firefoxPolicies";
import { plistValue } from "./plistValue";
import { readDefaultsPolicies } from "./readDefaultsPolicies";
import { type RunTool, runTool } from "./runTool";

const ENABLED = "EnterprisePoliciesEnabled";

/**
 * Writes the policy to the user's defaults domain for Firefox on macOS, which
 * it reads once EnterprisePoliciesEnabled is set. Unlike distribution/policies.json
 * inside the app bundle, this needs no App Management permission.
 */
export function writeDefaultsPolicies(
	domain: string,
	xpiUrl: string,
	run: RunTool = runTool,
	webServer?: string,
): boolean {
	const existing = readDefaultsPolicies(run, domain, [
		...MANAGED_POLICIES,
		ENABLED,
	]);
	const next: Record<string, unknown> = {
		...firefoxPolicies(existing, xpiUrl, webServer),
		[ENABLED]: true,
	};
	let changed = false;
	for (const name of [...MANAGED_POLICIES, ENABLED]) {
		if (isDeepStrictEqual(existing[name], next[name])) continue;
		const { ok, output } = run("defaults", [
			"write",
			domain,
			name,
			plistValue(next[name]),
		]);
		if (!ok)
			throw new Error(
				`could not write ${name} to defaults ${domain}: ${output}`,
			);
		changed = true;
	}
	return changed;
}
