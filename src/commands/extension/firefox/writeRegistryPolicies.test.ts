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
			return "The operation completed successfully.";
		}
		if (!(name in values)) return undefined;
		return `\nHKEY_CURRENT_USER\\Software\\Policies\\Mozilla\\Firefox\n    ${name}    REG_MULTI_SZ    ${values[name]}\n`;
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
		).toMatchObject({ installation_mode: "force_installed", install_url: URL });
		expect(JSON.parse(registry.values.Preferences)).toEqual({
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
		});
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

	it("throws when reg cannot write", () => {
		expect(() => writeRegistryPolicies(URL, () => undefined)).toThrow(
			/could not write ExtensionSettings/,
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
