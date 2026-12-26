import { describe, expect, it } from "vitest";
import { firefoxPolicies, MANAGED_POLICIES } from "./firefoxPolicies";

const URL = "file:///Users/me/.assist/extension/assist-extension.xpi";

describe("firefoxPolicies", () => {
	it("installs the local xpi, lets the web server install updates and locks signature checks off", () => {
		expect(firefoxPolicies({}, URL)).toEqual({
			ExtensionSettings: {
				"assist@staff0rd.github.io": {
					installation_mode: "normal_installed",
					install_url: URL,
					updates_disabled: true,
				},
			},
			InstallAddonsPermission: { Allow: ["http://localhost:3100"] },
			Preferences: {
				"xpinstall.signatures.required": { Value: false, Status: "locked" },
				"browser.aboutwelcome.enabled": { Value: false, Status: "locked" },
			},
			OverrideFirstRunPage: "",
			OverridePostUpdatePage: "",
			DontCheckDefaultBrowser: true,
		});
	});

	it("suppresses the welcome, post-update and default-browser screens over existing values", () => {
		const merged = firefoxPolicies(
			{
				OverrideFirstRunPage: "https://example.test/welcome",
				OverridePostUpdatePage: "https://example.test/updated",
				DontCheckDefaultBrowser: false,
				Preferences: { "browser.aboutwelcome.enabled": true },
			},
			URL,
		);
		expect(merged).toMatchObject({
			OverrideFirstRunPage: "",
			OverridePostUpdatePage: "",
			DontCheckDefaultBrowser: true,
			Preferences: {
				"browser.aboutwelcome.enabled": { Value: false, Status: "locked" },
			},
		});
	});

	it("names every policy it sets as managed", () => {
		expect(Object.keys(firefoxPolicies({}, URL)).sort()).toEqual(
			[...MANAGED_POLICIES].sort(),
		);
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

	it("adds the web server origin to existing install permissions once", () => {
		const existing = {
			InstallAddonsPermission: {
				Allow: ["https://example.test", "http://localhost:3100"],
				Default: false,
			},
		};
		expect(firefoxPolicies(existing, URL).InstallAddonsPermission).toEqual({
			Allow: ["https://example.test", "http://localhost:3100"],
			Default: false,
		});
	});

	it("allows the web server running on another port to install updates", () => {
		expect(
			firefoxPolicies({}, URL, "http://localhost:3200").InstallAddonsPermission,
		).toEqual({ Allow: ["http://localhost:3200"] });
	});
});
