// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { attachSiteGrants } from "./attachSiteGrants";

function stubBrowser(origins: string[]) {
	const stored: Record<string, unknown> = {
		siteGrants: { "amazon.com": new Date(2026, 11, 1).getTime() },
	};
	const remove = vi.fn(async ({ origins: removed }: { origins: string[] }) => {
		const index = origins.indexOf(removed[0]);
		if (index !== -1) origins.splice(index, 1);
		return true;
	});
	vi.stubGlobal("browser", {
		permissions: { getAll: async () => ({ origins }), remove },
		runtime: {
			getManifest: () => ({
				host_permissions: ["http://*/*"],
				content_scripts: [
					{ matches: ["https://github.com/*", "https://*.visualstudio.com/*"] },
					{ matches: ["https://*.visualstudio.com/*"] },
				],
			}),
		},
		storage: {
			local: {
				get: async (key: string) => ({ [key]: stored[key] }),
				set: async (items: Record<string, unknown>) =>
					Object.assign(stored, items),
			},
		},
	});
	return { remove, stored };
}

const rows = () =>
	[...document.querySelectorAll("[data-sites] li")].map((li) => li.textContent);

describe("attachSiteGrants", () => {
	beforeEach(() => {
		document.body.innerHTML =
			"<ul data-sites></ul><p data-sites-empty hidden>No sites yet.</p>";
	});
	afterEach(() => vi.unstubAllGlobals());

	it("lists granted sites, not the manifest's host permissions", async () => {
		stubBrowser([
			"http://*/*",
			"https://*.woolworths.com.au/*",
			"https://*.amazon.com/*",
		]);
		await attachSiteGrants();
		expect(rows()).toEqual([
			expect.stringMatching(/^amazon\.comAllowed .*Remove$/),
			"woolworths.com.auRemove",
		]);
		expect(
			document.querySelector<HTMLElement>("[data-sites-empty]")?.hidden,
		).toBe(true);
	});

	it("leaves out duplicate origins the manifest's content scripts declare", async () => {
		stubBrowser([
			"https://*.visualstudio.com/*",
			"https://*.visualstudio.com/*",
			"https://*.amazon.com/*",
			"https://*.amazon.com/*",
		]);
		await attachSiteGrants();
		expect(rows()).toEqual([expect.stringMatching(/^amazon\.com/)]);
	});

	it("revokes the Firefox permission on Remove and shows the empty state", async () => {
		const { remove, stored } = stubBrowser(["https://*.amazon.com/*"]);
		await attachSiteGrants();
		document.querySelector<HTMLButtonElement>("[data-sites] button")?.click();
		await vi.waitFor(() => expect(rows()).toEqual([]));
		expect(remove).toHaveBeenCalledWith({
			origins: ["https://*.amazon.com/*"],
		});
		expect(stored.siteGrants).toEqual({});
		expect(
			document.querySelector<HTMLElement>("[data-sites-empty]")?.hidden,
		).toBe(false);
	});

	it("lists a site Firefox only covers with <all_urls> and forgets it on Remove", async () => {
		const { stored } = stubBrowser(["<all_urls>"]);
		await attachSiteGrants();
		expect(rows()).toEqual([
			expect.stringMatching(/^amazon\.comAllowed /),
			"screenshots on any granted siteRemove",
		]);
		document
			.querySelector<HTMLButtonElement>('[aria-label="Remove amazon.com"]')
			?.click();
		await vi.waitFor(() =>
			expect(rows()).toEqual(["screenshots on any granted siteRemove"]),
		);
		expect(stored.siteGrants).toEqual({});
	});

	it("leaves out a recorded site Firefox no longer has access to", async () => {
		stubBrowser([]);
		await attachSiteGrants();
		expect(rows()).toEqual([]);
	});

	it("lists the screenshots permission and revokes it on Remove", async () => {
		const { remove } = stubBrowser(["https://*.amazon.com/*", "<all_urls>"]);
		await attachSiteGrants();
		expect(rows()).toEqual([
			expect.stringMatching(/^amazon\.com/),
			"screenshots on any granted siteRemove",
		]);
		document
			.querySelector<HTMLButtonElement>(
				'[aria-label="Remove screenshots on any granted site"]',
			)
			?.click();
		await vi.waitFor(() => expect(rows()).toHaveLength(1));
		expect(remove).toHaveBeenCalledWith({ origins: ["<all_urls>"] });
	});
});
