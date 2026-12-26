import { describe, expect, it } from "vitest";
import { developerEditionPolicyTarget } from "./developerEditionPolicyTarget";
import { firefoxSetupRefusal } from "./firefoxSetupRefusal";

describe("firefoxSetupRefusal", () => {
	it("refuses under WSL", () => {
		expect(
			firefoxSetupRefusal("wsl", { kind: "registry", installDir: "C:\\x" }),
		).toMatch(/does not run under WSL.*native Windows assist/);
	});

	it("refuses on unsupported platforms", () => {
		expect(firefoxSetupRefusal("linux", undefined)).toMatch(
			/macOS and Windows/,
		);
	});

	it("refuses with the download link when Developer Edition is missing", () => {
		expect(firefoxSetupRefusal("macos", undefined)).toMatch(
			/not installed.*https:\/\/www\.mozilla\.org\/firefox\/developer\//,
		);
	});

	it("allows setup when Developer Edition is found", () => {
		expect(
			firefoxSetupRefusal("windows", { kind: "registry", installDir: "C:\\x" }),
		).toBeUndefined();
	});
});

describe("developerEditionPolicyTarget", () => {
	it("targets the user's defaults domain for Developer Edition on macOS, not the app bundle", () => {
		const app = "/Applications/Firefox Developer Edition.app";
		expect(
			developerEditionPolicyTarget({
				platform: "macos",
				exists: (path) => path === app,
				home: "/Users/me",
			}),
		).toEqual({
			kind: "defaults",
			installDir: `${app}/Contents/MacOS`,
			domain: "org.mozilla.firefoxdeveloperedition",
		});
	});

	it("falls back to ~/Applications on macOS", () => {
		const app = "/Users/me/Applications/Firefox Developer Edition.app";
		expect(
			developerEditionPolicyTarget({
				platform: "macos",
				exists: (path) => path === app,
				home: "/Users/me",
			}),
		).toMatchObject({ installDir: `${app}/Contents/MacOS` });
	});

	it("targets the HKCU registry when Developer Edition is installed on Windows", () => {
		expect(
			developerEditionPolicyTarget({
				platform: "windows",
				env: { ProgramFiles: String.raw`C:\Program Files` },
				exists: (path) =>
					path ===
					String.raw`C:\Program Files\Firefox Developer Edition\firefox.exe`,
			}),
		).toEqual({
			kind: "registry",
			installDir: String.raw`C:\Program Files\Firefox Developer Edition`,
		});
	});

	it("finds nothing when Developer Edition is not installed", () => {
		expect(
			developerEditionPolicyTarget({ platform: "macos", exists: () => false }),
		).toBeUndefined();
		expect(
			developerEditionPolicyTarget({
				platform: "windows",
				env: { ProgramFiles: String.raw`C:\Program Files` },
				exists: () => false,
			}),
		).toBeUndefined();
	});
});
