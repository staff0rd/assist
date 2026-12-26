import { execFileSync } from "node:child_process";
import { firefoxPolicies } from "./firefoxPolicies";
import { parseRegValue } from "./parseRegValue";

export const POLICY_KEY = String.raw`HKCU\Software\Policies\Mozilla\Firefox`;

const VALUES = ["ExtensionSettings", "InstallAddonsPermission", "Preferences"];

type RegResult = { ok: boolean; output: string };
type RunReg = (args: string[]) => RegResult;

function runReg(args: string[]): RegResult {
	try {
		const output = execFileSync("reg", args, {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		});
		return { ok: true, output };
	} catch (error) {
		const { stderr, message } = error as { stderr?: string; message: string };
		return { ok: false, output: stderr?.trim() || message };
	}
}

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
		VALUES.map((name) => [name, readValue(reg, name)]),
	);
	const next = firefoxPolicies(existing, xpiUrl, webServer);
	let changed = false;
	for (const name of VALUES) {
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
