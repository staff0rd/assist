// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as answerBrowserProbesModule from "./answerBrowserProbes";
import { MAX_FIND_MATCHES } from "./findElements";
import { MAX_TREE_LINES } from "./pushTreeLine";
import { runBrowserRequest } from "./runBrowserRequest";
import { SCAN_BADGE_TAG } from "./scanBadge/buildScanBadge";
import { BROWSER_BADGE_TYPE, type BrowserRequest } from "./types";

type Listener = (message: unknown) => unknown;
type Frame = { url: string; document: Document; listener?: Listener };

const TAB = { id: 7, windowId: 1, active: true, url: "https://admin.test/" };
const SHOP = 11;
const PAY = 12;
const ADS = 13;

const mainDocument = document;
let frames: Map<number, Frame>;
let origins: string[];
let firefoxAllows: (url: string) => boolean;
const create = vi.fn();

function getFrameId(target: unknown): number {
	const inner =
		(target as Partial<HTMLIFrameElement>).localName === "iframe"
			? (target as HTMLIFrameElement).contentDocument
			: (target as Window).document;
	for (const [id, frame] of frames) if (frame.document === inner) return id;
	return -1;
}

const addListener = vi.fn();

function inFrame<T>(frame: Frame, action: () => T): T {
	vi.stubGlobal("document", frame.document);
	try {
		return action();
	} finally {
		vi.stubGlobal("document", mainDocument);
	}
}

async function loadScript(frame: Frame): Promise<void> {
	if (frame.listener) return;
	vi.stubGlobal("document", frame.document);
	vi.resetModules();
	const { answerBrowserProbes } = await vi.importActual<
		typeof answerBrowserProbesModule
	>("./answerBrowserProbes");
	vi.stubGlobal("document", mainDocument);
	answerBrowserProbes();
	frame.listener = addListener.mock.lastCall?.[0] as Listener;
}

function embed(id: number, url: string, parent: Document, html: string) {
	const iframe = parent.createElement("iframe");
	iframe.title = url;
	parent.body.append(iframe);
	const inner = iframe.contentDocument as Document;
	inner.body.innerHTML = html;
	frames.set(id, { url, document: inner });
	return { iframe, document: inner };
}

const sendMessage = vi.fn(
	async (_tab: number, message: unknown, options?: { frameId: number }) => {
		const targets = options ? [frames.get(options.frameId)] : frames.values();
		const answers = [...targets].flatMap((frame) => {
			const answer =
				frame?.listener && inFrame(frame, () => frame.listener?.(message));
			return answer === undefined ? [] : [answer];
		});
		expect(answers.length).toBeLessThanOrEqual(1);
		return answers[0];
	},
);

async function executeScript(injection: {
	target: { frameIds?: number[] };
	files?: string[];
}) {
	const id = injection.target.frameIds?.[0] ?? 0;
	const frame = frames.get(id);
	if (!frame || !firefoxAllows(frame.url))
		throw new Error("Missing host permission for the tab or frames");
	if (injection.files) await loadScript(frame);
	return [{ frameId: id, result: frame.url }];
}

async function run(request: BrowserRequest) {
	vi.useFakeTimers({ toFake: ["setTimeout"] });
	const reply = runBrowserRequest(request);
	await vi.runAllTimersAsync();
	const settled = await reply;
	vi.useRealTimers();
	return settled;
}

async function treeLines(request: BrowserRequest): Promise<string[]> {
	const reply = await run(request);
	if (!reply.ok) throw new Error(reply.error);
	return (reply.result as unknown as { tree: string }).tree.split("\n");
}

const readLines = (interactive = false) =>
	treeLines({ op: "read", interactive });
const findLines = (query: string) => treeLines({ op: "find", query });

const AD = 'iframe "https://ads.test/" [ref] domain="ads.test" not allowed';

function embedAd(parent = document) {
	const { iframe } = embed(
		ADS,
		"https://ads.test/",
		parent,
		"<button>Ad</button>",
	);
	Object.defineProperty(iframe, "src", { value: "https://ads.test/frame" });
}

const refIn = (lines: string[], name: string) =>
	/\[(ref_\w+)\]/.exec(
		lines.find((line) => line.includes(`"${name}"`)) ?? "",
	)?.[1] ?? "";

const anonymous = (lines: string[]) =>
	lines.map((line) => line.replace(/\[ref_\w+\]/, "[ref]"));

describe("runBrowserRequest in embedded pages", () => {
	let shop: ReturnType<typeof embed>;
	let pay: ReturnType<typeof embed>;

	beforeEach(() => {
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		document.body.innerHTML = "<button>Save</button>";
		frames = new Map([[0, { url: TAB.url, document }]]);
		origins = [
			"https://*.admin.test/*",
			"https://*.shop.test/*",
			"https://*.pay.test/*",
		];
		firefoxAllows = (url) =>
			origins.some((o) => o.includes(new URL(url).hostname));
		shop = embed(
			SHOP,
			"https://shop.test/",
			document,
			"<button>Buy</button><input aria-label='Qty'>",
		);
		document.body.append(document.createElement("hr"));
		pay = embed(
			PAY,
			"https://pay.test/",
			shop.document,
			"<button>Pay</button>",
		);
		document.body.insertAdjacentHTML("beforeend", "<a href='/x'>Help</a>");
		vi.stubGlobal("browser", {
			runtime: {
				getManifest: () => ({ version: "1.0.0" }),
				getFrameId,
				onMessage: { addListener },
			},
			tabs: {
				query: async () => [TAB],
				sendMessage,
				get: async () => ({ status: "complete", url: TAB.url }),
			},
			windows: { getLastFocused: async () => ({ id: 1 }), create },
			permissions: { getAll: async () => ({ origins }) },
			scripting: { executeScript },
		});
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		create.mockClear();
		sendMessage.mockClear();
		document.documentElement.querySelector(SCAN_BADGE_TAG)?.remove();
		delete (globalThis as Record<string, unknown>).__assistScanBadge;
	});

	it("lists allowed embedded pages inline under their iframes, nested ones too", async () => {
		expect(anonymous(await readLines())).toEqual([
			'button "Save" [ref]',
			'iframe "https://shop.test/" [ref]',
			'  button "Buy" [ref]',
			'  textbox "Qty" [ref]',
			'  iframe "https://pay.test/" [ref]',
			'    button "Pay" [ref]',
			'link "Help" [ref] href="/x"',
		]);
	});

	it("lists embedded controls flat with --interactive", async () => {
		expect(anonymous(await readLines(true))).toEqual([
			'button "Save" [ref]',
			'button "Buy" [ref]',
			'textbox "Qty" [ref]',
			'button "Pay" [ref]',
			'link "Help" [ref] href="/x"',
		]);
	});

	it("gives every element in the tab its own ref and acts on the one it names", async () => {
		const lines = await readLines();
		const refs = lines.map((line) => /\[(ref_\w+)\]/.exec(line)?.[1]);
		expect(new Set(refs).size).toBe(lines.length);
		const clicked: string[] = [];
		for (const page of [document, shop.document, pay.document])
			page.addEventListener("click", (event) =>
				clicked.push((event.target as Element).textContent ?? ""),
			);
		for (const name of ["Pay", "Save", "Buy"])
			await expect(
				run({ op: "click", ref: refIn(lines, name) }),
			).resolves.toMatchObject({ ok: true });
		expect(clicked).toEqual(["Pay", "Save", "Buy"]);
	});

	it("types into a field in an embedded page", async () => {
		const ref = refIn(await readLines(), "Qty");
		await expect(run({ op: "type", ref, text: "3" })).resolves.toMatchObject({
			ok: true,
		});
		expect(shop.document.querySelector("input")?.value).toBe("3");
	});

	it.each([
		["Firefox refuses", false],
		["only screenshots let Firefox reach", true],
	])("neither reads nor asks for a site %s", async (_which, everySite) => {
		embedAd();
		if (everySite) firefoxAllows = () => true;
		for (const lines of [
			await readLines(),
			await readLines(true),
			await findLines("ad"),
		]) {
			expect(refIn(lines, "Ad")).toBe("");
			expect(anonymous(lines).filter((line) => line === AD)).toHaveLength(1);
		}
		expect(create).not.toHaveBeenCalled();
	});

	it("follows the same rules for a site embedded in an embedded page", async () => {
		embedAd(shop.document);
		expect(anonymous(await readLines())).toContain(`  ${AD}`);
		expect(anonymous(await findLines("pay"))).toEqual([
			'iframe "https://pay.test/" [ref]',
			'button "Pay" [ref]',
			AD,
		]);
	});

	it("names no site when the iframe's src is allowed but Firefox refuses the page now in it", async () => {
		Object.defineProperty(pay.iframe, "src", { value: "https://pay.test/" });
		firefoxAllows = (url) => !url.includes("pay.test");
		expect(anonymous(await readLines())).toContain(
			'  iframe "https://pay.test/" [ref] not readable',
		);
		expect(create).not.toHaveBeenCalled();
	});

	it("finds matches in embedded pages, in page order, with refs that click", async () => {
		const lines = await findLines("button");
		expect(anonymous(lines)).toEqual([
			'button "Save" [ref]',
			'button "Buy" [ref]',
			'button "Pay" [ref]',
		]);
		const clicked = vi.fn();
		pay.document.addEventListener("click", clicked);
		await run({ op: "click", ref: refIn(lines, "Pay") });
		expect(clicked).toHaveBeenCalledOnce();
	});

	it("still names a page that is not allowed when find matches nothing or too much", async () => {
		embedAd();
		expect(anonymous(await findLines("checkout"))).toEqual([
			'no elements match "checkout"',
			AD,
		]);
		shop.document.body.innerHTML = "<button>Item</button>".repeat(
			MAX_FIND_MATCHES + 3,
		);
		document.body.insertAdjacentHTML("afterbegin", "<button>Item</button>");
		const lines = anonymous(await findLines("item"));
		expect(lines).toHaveLength(MAX_FIND_MATCHES + 2);
		expect(lines.slice(-2)).toEqual([AD, "… 4 more; narrow the query"]);
	});

	it("skips a hidden iframe", async () => {
		shop.iframe.hidden = true;
		expect(anonymous(await readLines())).toEqual([
			'button "Save" [ref]',
			'link "Help" [ref] href="/x"',
		]);
	});

	it("fails an old ref once its embedded page reloads, even after a fresh read", async () => {
		const ref = refIn(await readLines(), "Buy");
		const stale = {
			ok: false,
			error: `${ref} is not on the page any more; re-run \`assist browser read\` for fresh refs`,
		};
		frames.set(SHOP, { ...(frames.get(SHOP) as Frame), listener: undefined });
		await expect(run({ op: "click", ref })).resolves.toMatchObject(stale);
		expect(refIn(await readLines(), "Buy")).not.toBe(ref);
		await expect(run({ op: "click", ref })).resolves.toMatchObject(stale);
	});

	it("refuses an embedded ref once its site is no longer allowed", async () => {
		const ref = refIn(await readLines(), "Buy");
		origins = ["https://*.admin.test/*"];
		await expect(run({ op: "click", ref })).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining("is not allowed to act"),
		});
	});

	it("shows the shade once, over the main page", async () => {
		const [onMain, onShop, onPay] = [document, shop.document, pay.document].map(
			(page) => vi.spyOn(page.documentElement, "append"),
		);
		const ref = refIn(await readLines(), "Pay");
		expect(onMain).toHaveBeenCalledOnce();
		sendMessage.mockClear();
		await run({ op: "click", ref, doing: "Paying" });
		expect(sendMessage).toHaveBeenCalledWith(
			TAB.id,
			{ type: BROWSER_BADGE_TYPE, action: "show", doing: "Paying" },
			{ frameId: 0 },
		);
		expect(onShop).not.toHaveBeenCalled();
		expect(onPay).not.toHaveBeenCalled();
	});

	it("caps the whole read, not each page", async () => {
		shop.document.body.innerHTML = "<button>b</button>".repeat(MAX_TREE_LINES);
		const lines = await readLines();
		expect(lines).toHaveLength(MAX_TREE_LINES + 1);
		expect(lines.at(-1)).toMatch(/^… stopped at 2000 lines/);
	});
});
