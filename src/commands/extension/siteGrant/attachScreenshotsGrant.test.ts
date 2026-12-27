// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { attachScreenshotsGrant } from "./attachScreenshotsGrant";

function load(stored: Record<string, unknown>) {
	document.body.innerHTML = new DOMParser().parseFromString(
		readFileSync("extension/options.html", "utf8"),
		"text/html",
	).body.innerHTML;
	const changed: ((changes: object) => void)[] = [];
	const set = async (items: Record<string, unknown>) => {
		Object.assign(stored, items);
		for (const listener of changed) listener(items);
	};
	vi.stubGlobal("browser", {
		runtime: {},
		tabs: {},
		storage: {
			local: { get: async (key: string) => ({ [key]: stored[key] }), set },
			onChanged: {
				addListener: (l: (changes: object) => void) => changed.push(l),
			},
		},
	});
	return { set };
}

const status = () =>
	document.querySelector("[data-screenshots-status]")?.textContent;
const remove = () =>
	document.querySelector<HTMLButtonElement>("[data-remove-screenshots]");

describe("attachScreenshotsGrant", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("takes back an allowance", async () => {
		const stored = { screenshotsAllowedAt: 1 };
		load(stored);
		await attachScreenshotsGrant();
		expect(status()).toBe("Allowed");
		remove()?.click();
		await vi.waitFor(() => expect(status()).toMatch(/^Not allowed yet/));
		expect(remove()?.hidden).toBe(true);
		expect(stored.screenshotsAllowedAt).toBeNull();
	});

	it("shows one given while options is open", async () => {
		const { set } = load({});
		await attachScreenshotsGrant();
		expect(remove()?.hidden).toBe(true);
		await set({ screenshotsAllowedAt: 1 });
		await vi.waitFor(() => expect(status()).toBe("Allowed"));
	});
});
