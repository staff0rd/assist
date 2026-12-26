import { firefoxPolicies, MANAGED_POLICIES } from "./firefoxPolicies";
import { parseRegValue } from "./parseRegValue";
import { runTool, type ToolResult } from "./runTool";

export const POLICY_KEY = String.raw`HKCU\Software\Policies\Mozilla\Firefox`;

type RunReg = (args: string[]) => ToolResult;

const runReg: RunReg = (args) => runTool("reg", args);

function readValue(reg: RunReg, name: string): unknown {
	const { ok, output } = reg(["query", POLICY_KEY, "/v", name]);
	return ok ? parseRegValue(output, name) : undefined;
}

function writeError(name: string, output: string): Error {
	const denied = /access is denied/i.test(output);
	return new Error(
		denied
			? `Windows denied writing ${name} to ${POLICY_KEY} — re-run this setup once from a terminal opened with "Run as administrator" (rebuilt xpis keep the same file:// URL, so later updates need no elevation)`
			: `could not write ${name} to ${POLICY_KEY}: ${output}`,
	);
}

export function writeRegistryPolicies(
	xpiUrl: string,
	reg: RunReg = runReg,
	webServer?: string,
): boolean {
	const existing = Object.fromEntries(
		MANAGED_POLICIES.map((name) => [name, readValue(reg, name)]),
	);
	const next = firefoxPolicies(existing, xpiUrl, webServer);
	let changed = false;
	for (const name of MANAGED_POLICIES) {
		const json = JSON.stringify(next[name]);
		if (JSON.stringify(existing[name]) === json) continue;
		const { ok, output } = reg([
			"add",
			POLICY_KEY,
			"/v",
			name,
			"/t",
			"REG_MULTI_SZ",
			"/d",
			json,
			"/f",
		]);
		if (!ok) throw writeError(name, output);
		changed = true;
	}
	return changed;
}
