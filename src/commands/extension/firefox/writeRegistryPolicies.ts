import { execFileSync } from "node:child_process";
import { firefoxPolicies } from "./firefoxPolicies";
import { parseRegValue } from "./parseRegValue";

export const POLICY_KEY = String.raw`HKCU\Software\Policies\Mozilla\Firefox`;

const VALUES = ["ExtensionSettings", "Preferences"];

type RunReg = (args: string[]) => string | undefined;

function runReg(args: string[]): string | undefined {
	try {
		return execFileSync("reg", args, {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
	} catch {
		return undefined;
	}
}

function readValue(reg: RunReg, name: string): unknown {
	const output = reg(["query", POLICY_KEY, "/v", name]);
	return output === undefined ? undefined : parseRegValue(output, name);
}

export function writeRegistryPolicies(
	xpiUrl: string,
	reg: RunReg = runReg,
): boolean {
	const existing = Object.fromEntries(
		VALUES.map((name) => [name, readValue(reg, name)]),
	);
	const next = firefoxPolicies(existing, xpiUrl);
	let changed = false;
	for (const name of VALUES) {
		const json = JSON.stringify(next[name]);
		if (JSON.stringify(existing[name]) === json) continue;
		const written = reg([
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
		if (written === undefined)
			throw new Error(`could not write ${name} to ${POLICY_KEY}`);
		changed = true;
	}
	return changed;
}
