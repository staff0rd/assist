// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { showRunApproval } from "./showRunApproval";

function spyOnPanel() {
	const attachShadow = vi.spyOn(Element.prototype, "attachShadow");
	const listen = vi.spyOn(HTMLButtonElement.prototype, "addEventListener");
	const panel = () => attachShadow.mock.results[0]?.value as ShadowRoot;
	const button = (selector: string) =>
		panel().querySelector(selector) as HTMLButtonElement;
	return {
		panel,
		scriptedClick: (selector: string) => button(selector).click(),
		// why: jsdom cannot dispatch a trusted event, so hand the listener one
		userClick(selector: string) {
			const call = listen.mock.contexts.indexOf(button(selector));
			const listener = listen.mock.calls[call]?.[1] as (event: object) => void;
			listener({ isTrusted: true });
		},
	};
}

const shown = () => document.querySelector("[data-assist-run-approval]");

describe("showRunApproval", () => {
	let view: ReturnType<typeof spyOnPanel>;
	beforeEach(() => {
		vi.useFakeTimers();
		view = spyOnPanel();
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		shown()?.remove();
	});

	it("shows the full script and what allowing covers", () => {
		void showRunApproval("return document.title;", 60_000);
		expect(view.panel().querySelector("pre")?.textContent).toBe(
			"return document.title;",
		);
		expect(view.panel().querySelector("p")?.textContent).toBe(
			`Allowing for 1 hour runs later scripts on ${location.host} without showing them to you.`,
		);
	});

	it.each([
		["button.run", "run"],
		["button.allow", "allow"],
		["button.dismiss", "declined"],
	])("resolves when the user clicks %s", async (selector, expected) => {
		const decision = showRunApproval("return 1;", 60_000);
		view.userClick(selector);
		await expect(decision).resolves.toBe(expected);
		expect(shown()).toBeNull();
	});

	it("ignores scripted clicks on every button", async () => {
		const decision = showRunApproval("return 1;", 3_000);
		for (const selector of ["button.run", "button.allow", "button.dismiss"])
			view.scriptedClick(selector);
		expect(shown()).not.toBeNull();
		await vi.advanceTimersByTimeAsync(3_000);
		await expect(decision).resolves.toBe("timeout");
	});

	it("keeps its buttons out of the page's reach", () => {
		void showRunApproval("return 1;", 60_000);
		expect(shown()?.shadowRoot).toBeNull();
	});

	it("resolves timeout and removes the panel when nobody decides", async () => {
		const decision = showRunApproval("return 1;", 3_000);
		await vi.advanceTimersByTimeAsync(3_000);
		await expect(decision).resolves.toBe("timeout");
		expect(shown()).toBeNull();
	});

	it("stays without a countdown when it has no time limit", async () => {
		const decision = showRunApproval("return 1;", undefined);
		await vi.advanceTimersByTimeAsync(5 * 60 * 60_000);
		expect(shown()).not.toBeNull();
		expect(view.panel().querySelector<HTMLElement>(".countdown")?.hidden).toBe(
			true,
		);
		view.userClick("button.run");
		await expect(decision).resolves.toBe("run");
	});
});
