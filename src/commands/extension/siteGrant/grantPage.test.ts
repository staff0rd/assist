// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { grantPage } from "./grantPage";

function load(search: string) {
	const html = readFileSync("extension/grant.html", "utf8");
	document.documentElement.innerHTML = html.replace(
		/<script[^>]*><\/script>/,
		"",
	);
	globalThis.history.replaceState(null, "", `/grant.html${search}`);
	const request = vi.fn().mockResolvedValue(false);
	const sendMessage = vi.fn().mockResolvedValue(undefined);
	const set = vi.fn().mockResolvedValue(undefined);
	vi.stubGlobal("browser", {
		permissions: { request },
		runtime: { sendMessage },
		storage: { local: { get: async () => ({}), set } },
	});
	vi.spyOn(globalThis, "close").mockImplementation(() => undefined);
	grantPage(document);
	return { request, sendMessage, set };
}

const visibleText = () =>
	[...document.querySelectorAll<HTMLElement>("[data-for]")]
		.filter((element) => !element.hidden)
		.map((element) => element.textContent?.replace(/\s+/g, " ").trim());

describe("grantPage", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.useRealTimers();
	});

	it("pings the background while open so Firefox does not suspend it", () => {
		vi.useFakeTimers();
		const { sendMessage } = load("?domain=amazon.com.au&id=1&for=site");
		vi.advanceTimersByTime(25_000);
		expect(sendMessage).toHaveBeenCalledTimes(2);
		expect(sendMessage).toHaveBeenCalledWith({
			type: "assist-site-grant-keepalive",
		});
	});

	it("asks for the site's subdomains by default", () => {
		const { request } = load("?domain=amazon.com.au&id=1&for=site");
		expect(document.title).toBe("Let assist act on amazon.com.au?");
		expect(visibleText()[0]).toBe("Let assist act on amazon.com.au?");
		document.querySelector<HTMLButtonElement>("[data-allow]")?.click();
		expect(request).toHaveBeenCalledWith({
			origins: ["https://*.amazon.com.au/*"],
		});
	});

	it("names the tab as plain text, and only when it has a title", () => {
		const tab = () => document.querySelector<HTMLElement>("[data-tab]");
		load("?domain=amazon.com.au&id=1&for=site");
		expect(tab()?.hidden).toBe(true);
		load("?domain=amazon.com.au&id=1&for=site&tab=%3Cb%3EToys%3C%2Fb%3E");
		expect(tab()?.hidden).toBe(false);
		expect(tab()?.innerHTML).toBe("Tab: &lt;b&gt;Toys&lt;/b&gt;");
	});

	it("asks for <all_urls> in screenshots mode", () => {
		const { request } = load("?domain=amazon.com.au&id=1&for=screenshots");
		expect(document.title).toBe("Let assist take screenshots?");
		expect(visibleText()).toContain("Allow screenshots");
		expect(visibleText()).not.toContain("Allow amazon.com.au");
		document.querySelector<HTMLButtonElement>("[data-allow]")?.click();
		expect(request).toHaveBeenCalledWith({ origins: ["<all_urls>"] });
	});

	it.each([
		["site", [[{ siteGrants: { "amazon.com.au": expect.any(Number) } }]]],
		["screenshots", [[{ screenshotsAllowedAt: expect.any(Number) }]]],
	])(
		"records only what was asked for when allowing it (%s)",
		async (subject, saved) => {
			const { request, sendMessage, set } = load(
				`?domain=amazon.com.au&id=1&for=${subject}`,
			);
			request.mockResolvedValue(true);
			document.querySelector<HTMLButtonElement>("[data-allow]")?.click();
			await vi.waitFor(() =>
				expect(sendMessage).toHaveBeenCalledWith({
					type: "assist-site-grant",
					id: "1",
					allowed: true,
				}),
			);
			expect(set.mock.calls).toEqual(saved);
		},
	);
});
