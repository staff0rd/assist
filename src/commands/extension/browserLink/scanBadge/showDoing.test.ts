// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BROWSER_BADGE_TYPE, BROWSER_PROBE_TYPE } from "../types";
import { answerBrowserProbes } from "../answerBrowserProbes";

type Listener = (message: unknown) => Promise<unknown>;

describe("showDoing", () => {
	let root: ShadowRoot | undefined;
	let listener: Listener;
	let probe: (doing?: string) => Promise<unknown>;
	let badge: (doing?: string) => Promise<unknown>;

	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		const attach = Element.prototype.attachShadow;
		vi.spyOn(Element.prototype, "attachShadow").mockImplementation(
			function attachShadow(this: Element, init) {
				root = attach.call(this, init);
				return root;
			},
		);
		const addListener = vi.fn();
		vi.stubGlobal("browser", { runtime: { onMessage: { addListener } } });
		answerBrowserProbes();
		listener = addListener.mock.calls[0][0] as Listener;
		probe = (doing) =>
			listener({ type: BROWSER_PROBE_TYPE, op: "snapshot", doing });
		badge = (doing) =>
			listener({ type: BROWSER_BADGE_TYPE, action: "show", doing });
	});
	afterEach(() => {
		vi.runOnlyPendingTimers();
		vi.runOnlyPendingTimers();
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		root = undefined;
	});

	const labels = () => [...(root?.querySelectorAll(".doing") ?? [])];
	const shown = () =>
		[...(root?.querySelectorAll(".doing.shown") ?? [])].map(
			(label) => label.textContent,
		);

	it("shows the description as plain text", async () => {
		await probe("<b>Opening</b> order 1042");
		expect(shown()).toEqual(["<b>Opening</b> order 1042"]);
		expect(labels()[0].childElementCount).toBe(0);
	});

	it("shows the description a badge message carries", async () => {
		await badge("Loading order 1042");
		expect(shown()).toEqual(["Loading order 1042"]);
	});

	it("crossfades to a new command's description over 0.2s", async () => {
		await probe("Reading the orders list");
		await probe("Opening order 1042");
		expect(shown()).toEqual(["Opening order 1042"]);
		expect(labels()).toHaveLength(2);
		vi.advanceTimersByTime(200);
		expect(labels()).toHaveLength(1);
	});

	it("swaps the description at once in a background tab", async () => {
		vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		const add = vi.spyOn(Element.prototype, "append");
		await badge("Reading the orders list");
		const label = add.mock.calls.flat().at(-1) as Element;
		expect(label.className).toBe("doing shown");
		await badge("Opening order 1042");
		expect(labels()).toHaveLength(1);
		expect(shown()).toEqual(["Opening order 1042"]);
	});

	it("shows an uploaded file's name under the description", async () => {
		await badge("Attaching the test PDF");
		const [label] = labels();
		await listener({
			type: BROWSER_PROBE_TYPE,
			op: "upload",
			name: "<i>test.pdf",
			doing: "Attaching the test PDF",
		});
		expect(labels()).toEqual([label]);
		expect(label.querySelector("small")?.textContent).toBe("<i>test.pdf");
		await badge("Attaching the test PDF");
		expect(label.querySelector("small")).toBeNull();
	});

	it("keeps the same label when the description repeats", async () => {
		await probe("Reading the orders list");
		const [label] = labels();
		await probe("Reading the orders list");
		expect(labels()).toEqual([label]);
	});

	it("shows the shade with no label when there is no description", async () => {
		await probe();
		expect(root?.querySelector("canvas")).not.toBeNull();
		expect(labels()).toEqual([]);
	});

	it("drops the last description when the next command has none", async () => {
		await probe("Reading the orders list");
		await probe();
		expect(shown()).toEqual([]);
		vi.advanceTimersByTime(200);
		expect(labels()).toEqual([]);
	});
});
