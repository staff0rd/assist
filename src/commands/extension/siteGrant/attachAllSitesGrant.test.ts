// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { attachAllSitesGrant } from "./attachAllSitesGrant";

function stubBrowser({ granted = false, accepts = true } = {}) {
	const origins = new Set(["http://*/*", ...(granted ? ["<all_urls>"] : [])]);
	const request = vi.fn(async (wanted: { origins: string[] }) => {
		if (accepts) for (const origin of wanted.origins) origins.add(origin);
		return accepts;
	});
	const remove = vi.fn(async (unwanted: { origins: string[] }) => {
		for (const origin of unwanted.origins) origins.delete(origin);
		return true;
	});
	const set = vi.fn();
	vi.stubGlobal("browser", {
		permissions: {
			getAll: async () => ({ origins: [...origins] }),
			request,
			remove,
		},
		storage: { local: { get: async () => ({}), set } },
	});
	return { request, remove, set };
}

const button = (name: string) =>
	document.querySelector<HTMLButtonElement>(`[data-${name}-all-sites]`);

const state = () => ({
	status: document.querySelector("[data-all-sites-status]")?.textContent,
	allow: !button("grant")?.hidden,
	remove: !button("remove")?.hidden,
});

const ALLOWED = { status: "Allowed", allow: false, remove: true };
const NOT_ALLOWED = { status: "Not allowed", allow: true, remove: false };

describe("attachAllSitesGrant", () => {
	beforeEach(() => {
		const page = readFileSync("extension/options.html", "utf8");
		document.body.innerHTML = new DOMParser().parseFromString(
			page,
			"text/html",
		).body.innerHTML;
	});
	afterEach(() => {
		location.hash = "";
		vi.unstubAllGlobals();
	});

	it("asks Firefox for all sites within the click, allowing no site in assist", async () => {
		const { request, set } = stubBrowser();
		await attachAllSitesGrant();
		expect(state()).toEqual(NOT_ALLOWED);
		button("grant")?.click();
		expect(request).toHaveBeenCalledExactlyOnceWith({
			origins: ["<all_urls>"],
		});
		await vi.waitFor(() => expect(state()).toEqual(ALLOWED));
		expect(set).not.toHaveBeenCalled();
	});

	it("keeps offering it when the user says no to Firefox", async () => {
		const { request } = stubBrowser({ accepts: false });
		await attachAllSitesGrant();
		button("grant")?.click();
		await request.mock.results[0].value;
		await vi.waitFor(() => expect(state()).toEqual(NOT_ALLOWED));
	});

	it("takes the permission back", async () => {
		const { remove } = stubBrowser({ granted: true });
		await attachAllSitesGrant();
		expect(state()).toEqual(ALLOWED);
		button("remove")?.click();
		await vi.waitFor(() => expect(state()).toEqual(NOT_ALLOWED));
		expect(remove).toHaveBeenCalledWith({ origins: ["<all_urls>"] });
	});

	it("says so when Firefox keeps the permission", async () => {
		const { remove } = stubBrowser({ granted: true });
		remove.mockRejectedValue(new Error("locked by enterprise policies"));
		await attachAllSitesGrant();
		button("remove")?.click();
		await vi.waitFor(() =>
			expect(state().status).toMatch(/^Allowed\. Firefox did not take it back/),
		);
	});

	it("focuses the button when options is opened at it", async () => {
		stubBrowser();
		location.hash = "#all-sites";
		await attachAllSitesGrant();
		expect(document.activeElement).toBe(button("grant"));
	});
});
