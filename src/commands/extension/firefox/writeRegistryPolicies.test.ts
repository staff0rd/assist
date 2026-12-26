import { describe, expect, it } from "vitest";
import { parseRegValue } from "./parseRegValue";
import { writeRegistryPolicies } from "./writeRegistryPolicies";

const URL = "file:///C:/Users/me/.assist/extension/assist-extension.xpi";

function fakeRegistry(initial: Record<string, string> = {}) {
	const values = { ...initial };
	const adds: string[] = [];
	const reg = (args: string[]) => {
		const name = args[3];
		if (args[0] === "add") {
			values[name] = args[7];
			adds.push(name);
			return { ok: true, output: "The operation completed successfully." };
		}
		if (!(name in values)) return { ok: false, output: "not found" };
		return {
			ok: true,
			output: `\nHKEY_CURRENT_USER\\Software\\Policies\\Mozilla\\Firefox\n    ${name}    REG_MULTI_SZ    ${values[name]}\n`,
		};
	};
	return { values, adds, reg };
}

describe("writeRegistryPolicies", () => {
	it("writes ExtensionSettings and Preferences under HKCU", () => {
		const registry = fakeRegistry();
		expect(writeRegistryPolicies(URL, registry.reg)).toBe(true);
		expect(
			JSON.parse(registry.values.ExtensionSettings)[
				"assist@staff0rd.github.io"
			],
		).toMatchObject({
			installation_mode: "normal_installed",
			install_url: URL,
		});
		expect(JSON.parse(registry.values.Preferences)).toEqual({
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
			"browser.aboutwelcome.enabled": { Value: false, Status: "locked" },
		});
	});

	it("writes the first-run policies as JSON values", () => {
		const registry = fakeRegistry();
		writeRegistryPolicies(URL, registry.reg);
		expect(JSON.parse(registry.values.OverrideFirstRunPage)).toBe("");
		expect(JSON.parse(registry.values.OverridePostUpdatePage)).toBe("");
		expect(JSON.parse(registry.values.DontCheckDefaultBrowser)).toBe(true);
	});

	it("merges with existing registry policy values", () => {
		const registry = fakeRegistry({
			Preferences: JSON.stringify({ "browser.startup.page": 3 }),
		});
		writeRegistryPolicies(URL, registry.reg);
		expect(JSON.parse(registry.values.Preferences)).toMatchObject({
			"browser.startup.page": 3,
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
		});
	});

	it("is idempotent when re-run", () => {
		const registry = fakeRegistry();
		writeRegistryPolicies(URL, registry.reg);
		registry.adds.length = 0;
		expect(writeRegistryPolicies(URL, registry.reg)).toBe(false);
		expect(registry.adds).toEqual([]);
	});

	it("throws with reg's error when it cannot write", () => {
		const reg = () => ({ ok: false, output: "ERROR: Invalid syntax." });
		expect(() => writeRegistryPolicies(URL, reg)).toThrow(
			/could not write ExtensionSettings to .*: ERROR: Invalid syntax\./,
		);
	});

	it("asks for an elevated terminal when Windows denies the write", () => {
		const reg = () => ({ ok: false, output: "ERROR: Access is denied." });
		expect(() => writeRegistryPolicies(URL, reg)).toThrow(
			/Run as administrator/,
		);
	});
});

describe("parseRegValue", () => {
	it("reads a REG_MULTI_SZ JSON value with a trailing separator", () => {
		expect(
			parseRegValue(
				String.raw`    Preferences    REG_MULTI_SZ    {"a":1}\0`,
				"Preferences",
			),
		).toEqual({ a: 1 });
	});

	it("returns undefined for a value that is not JSON", () => {
		expect(
			parseRegValue("    Preferences    REG_SZ    nope", "Preferences"),
		).toBeUndefined();
	});
});
