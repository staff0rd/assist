import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const manifest = JSON.parse(
	readFileSync("extension/manifest.json", "utf8"),
) as {
	description: string;
	content_scripts: { js: string[]; matches: string[] }[];
	host_permissions: string[];
	optional_permissions?: string[];
	permissions: string[];
	web_accessible_resources: { resources: string[]; matches: string[] }[];
	content_security_policy?: { extension_pages?: string };
	action?: { default_icon?: unknown; default_popup?: string };
	options_ui?: { open_in_tab?: boolean };
};

describe("extension manifest", () => {
	it("keeps the description within AMO's 250 character limit", () => {
		expect(manifest.description.length).toBeLessThanOrEqual(250);
	});

	it("declares a CSP without upgrade-insecure-requests so the browser link's ws:// socket is not upgraded to wss://", () => {
		const csp = manifest.content_security_policy?.extension_pages;
		expect(csp).toBeDefined();
		expect(csp).not.toContain("upgrade-insecure-requests");
	});

	it("declares a toolbar action without a popup so clicking it fires action.onClicked", () => {
		expect(manifest.action?.default_icon).toBeDefined();
		expect(manifest.action).not.toHaveProperty("default_popup");
	});

	it("opens the options page in its own tab", () => {
		expect(manifest.options_ui?.open_in_tab).toBe(true);
	});

	it("injects the docs script on any http host so tailnet docs previews get the feedback popover", () => {
		const docs = manifest.content_scripts.find((s) => s.js.includes("docs.js"));
		expect(docs?.matches).toEqual(["http://*/*"]);
	});

	it("requires all-sites access at install, so a headless profile needs no click to get it", () => {
		expect(manifest.host_permissions).toEqual(["<all_urls>"]);
		expect(manifest).not.toHaveProperty("optional_host_permissions");
	});

	it("keeps userScripts optional", () => {
		expect(manifest.optional_permissions).toEqual(["userScripts"]);
		expect(manifest.permissions).not.toContain("userScripts");
	});

	it("can read a tab's URL and inject into it", () => {
		expect(manifest.permissions).toEqual(
			expect.arrayContaining(["tabs", "scripting"]),
		);
	});

	it("may open tabs in containers, with permissions Firefox grants an update without asking the user", () => {
		expect(manifest.permissions).toEqual(
			expect.arrayContaining(["contextualIdentities", "cookies"]),
		);
	});

	it("makes the assist icon loadable on every host it can inject into, including granted https sites", () => {
		const iconMatches = manifest.web_accessible_resources
			.filter((r) => r.resources.includes("icons/assist-32.png"))
			.flatMap((r) => r.matches);
		expect(iconMatches).toEqual(
			expect.arrayContaining(["http://*/*", "https://*/*"]),
		);
	});

	it("bundles every content script it declares", () => {
		const tsup = readFileSync("tsup.config.ts", "utf8");
		for (const file of manifest.content_scripts.flatMap((s) => s.js))
			expect(tsup).toMatch(
				new RegExp(
					`\\b${file.replace(/\.js$/, "")}:\\s*"src/commands/extension/`,
				),
			);
	});
});
