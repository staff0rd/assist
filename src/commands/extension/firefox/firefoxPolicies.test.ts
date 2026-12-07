import { describe, expect, it } from "vitest";
import { firefoxPolicies } from "./firefoxPolicies";

const URL = "file:///Users/me/.assist/extension/assist-extension.xpi";

describe("firefoxPolicies", () => {
	it("force-installs the local xpi and locks signature checks off", () => {
		expect(firefoxPolicies({}, URL)).toEqual({
			ExtensionSettings: {
				"assist@staff0rd.github.io": {
					installation_mode: "force_installed",
					install_url: URL,
					updates_disabled: true,
				},
			},
			Preferences: {
				"xpinstall.signatures.required": { Value: false, Status: "locked" },
			},
		});
	});

	it("keeps other policies, extensions and preferences", () => {
		const merged = firefoxPolicies(
			{
				DisableTelemetry: true,
				ExtensionSettings: {
					"other@example": { installation_mode: "blocked" },
				},
				Preferences: { "browser.tabs.warnOnClose": false },
			},
			URL,
		);
		expect(merged.DisableTelemetry).toBe(true);
		expect(merged.ExtensionSettings).toMatchObject({
			"other@example": { installation_mode: "blocked" },
			"assist@staff0rd.github.io": { install_url: URL },
		});
		expect(merged.Preferences).toMatchObject({
			"browser.tabs.warnOnClose": false,
			"xpinstall.signatures.required": { Value: false, Status: "locked" },
		});
	});

	it("replaces a stale assist entry", () => {
		const merged = firefoxPolicies(
			{
				ExtensionSettings: {
					"assist@staff0rd.github.io": { installation_mode: "blocked" },
				},
			},
			URL,
		);
		expect(merged.ExtensionSettings).toEqual(
			firefoxPolicies({}, URL).ExtensionSettings,
		);
	});
});
