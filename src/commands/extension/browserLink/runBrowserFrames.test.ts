// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as answerBrowserProbesModule from "./answerBrowserProbes";
import { MAX_FIND_MATCHES } from "./findElements";
import { listenForSiteGrants } from "../siteGrant/listenForSiteGrants";
import type { OpenPrompt } from "./openPrompts";
import { MAX_TREE_LINES } from "./pushTreeLine";
import { runBrowserRequest } from "./runBrowserRequest";
import { SCAN_BADGE_TAG } from "./scanBadge/buildScanBadge";
import {
	BROWSER_AIM_TYPE,
	BROWSER_BADGE_TYPE,
	BROWSER_MOUSE_TYPE,
	type BrowserRequest,
} from "./types";

type Listener = (message: unknown) => unknown;
type Frame = { url: string; document: Document; listener?: Listener };

const TAB = { id: 7, windowId: 1, active: true, url: "https://admin.test/" };
const SHOP = 11;
const PAY = 12;
const ADS = 13;

const mainDocument = document;
let frames: Map<number, Frame>;
let origins: string[];
let siteGrants: Record<string, number>;
let firefoxAllows: (url: string) => boolean;
const create = vi.fn(async (_window: { url: string }) => ({ id: 99 }));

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
	vi.useFakeTimers({
		toFake: [
			"setTimeout",
			"clearTimeout",
			"performance",
			"requestAnimationFrame",
			"cancelAnimationFrame",
		],
	});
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

const AD =
	'iframe "https://ads.test/" [ref] domain="ads.test" not allowed; run `assist browser read --frame ref` to ask for access';

function embedAd(parent = document) {
	const { iframe } = embed(
		ADS,
		"https://ads.test/",
		parent,
		"<button>Ad</button>",
	);
	Object.defineProperty(iframe, "src", { value: "https://ads.test/frame" });
}

const readFrameAt = (ref: string) => run({ op: "read", frame: ref });

function answerGrant(allowed: boolean, meanwhile = () => {}) {
	listenForSiteGrants(undefined);
	const settle = addListener.mock.lastCall?.[0] as Listener;
	create.mockImplementationOnce(async ({ url }) => {
		if (allowed) {
			origins.push("https://*.ads.test/*");
			siteGrants["ads.test"] = 1;
		}
		meanwhile();
		const id = new URL(url).searchParams.get("id");
		settle({ type: "assist-site-grant", id, allowed });
		return { id: 99 };
	});
}

const askedFor = () =>
	create.mock.calls.map(([{ url }]) => new URL(url).searchParams.get("domain"));

const refIn = (lines: string[], name: string) =>
	/\[(ref_\w+)\]/.exec(
		lines.find((line) => line.includes(`"${name}"`)) ?? "",
	)?.[1] ?? "";

const anonymous = (lines: string[]) =>
	lines.map((line) => line.replace(/ref_\w+/g, "ref"));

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
		siteGrants = { "admin.test": 1, "shop.test": 1, "pay.test": 1 };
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
				getURL: (path: string) => `https://extension.test/${path}`,
				onMessage: { addListener },
			},
			tabs: {
				query: async () => [TAB],
				sendMessage,
				get: async () => ({ status: "complete", url: TAB.url }),
			},
			windows: {
				getLastFocused: async () => ({ id: 1 }),
				create,
				remove: async () => {},
			},
			permissions: { getAll: async () => ({ origins }) },
			storage: {
				local: {
					get: async () => ({ siteGrants, siteGrantsImported: true }),
				},
			},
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

	it("asks for the embedded site with --frame, then prints only that page", async () => {
		embedAd();
		const ref = refIn(await readLines(), "https://ads.test/");
		answerGrant(true);
		const lines = await treeLines({ op: "read", frame: ref });
		expect(anonymous(lines)).toEqual(['button "Ad" [ref]']);
		expect(askedFor()).toEqual(["ads.test"]);
		const clicked = vi.fn();
		frames.get(ADS)?.document.addEventListener("click", clicked);
		await run({ op: "click", ref: refIn(lines, "Ad") });
		expect(clicked).toHaveBeenCalledOnce();
		expect(anonymous(await readLines())).toContain('  button "Ad" [ref]');
		expect(create).toHaveBeenCalledOnce();
	});

	it("reads an allowed page with --frame without asking, with the pages nested in it", async () => {
		const ref = refIn(await readLines(), "https://shop.test/");
		expect(anonymous(await treeLines({ op: "read", frame: ref }))).toEqual([
			'button "Buy" [ref]',
			'textbox "Qty" [ref]',
			'iframe "https://pay.test/" [ref]',
			'  button "Pay" [ref]',
		]);
		expect(create).not.toHaveBeenCalled();
	});

	it("asks for a site embedded in an embedded page", async () => {
		embedAd(shop.document);
		const ref = refIn(await readLines(), "https://ads.test/");
		answerGrant(true);
		expect(anonymous(await treeLines({ op: "read", frame: ref }))).toEqual([
			'button "Ad" [ref]',
		]);
		expect(askedFor()).toEqual(["ads.test"]);
	});

	it("names the embedded site when it is denied, and still reads the outer page", async () => {
		embedAd();
		const ref = refIn(await readLines(), "https://ads.test/");
		answerGrant(false);
		await expect(readFrameAt(ref)).resolves.toEqual({
			ok: false,
			tabUrl: TAB.url,
			error: "assist was not allowed to act on ads.test",
		});
		expect(anonymous(await readLines())).toContain(AD);
		await expect(
			run({ op: "click", ref: refIn(await readLines(), "Save") }),
		).resolves.toMatchObject({ ok: true });
	});

	it("fails a click on the ref of an iframe not allowed yet, naming read --frame", async () => {
		embedAd();
		const ref = refIn(await readLines(), "https://ads.test/");
		await expect(run({ op: "click", ref })).resolves.toMatchObject({
			ok: false,
			error: expect.stringContaining(
				`run \`assist browser read --frame ${ref}\``,
			),
		});
		expect(askedFor()).toEqual([]);
	});

	it("names the embedded site when nobody answers", async () => {
		embedAd();
		const ref = refIn(await readLines(), "https://ads.test/");
		await expect(readFrameAt(ref)).resolves.toMatchObject({
			ok: false,
			error: "nobody answered the request to let assist act on ads.test",
		});
	});

	it("does not read a page that moved to another site while the user was asked", async () => {
		embedAd();
		firefoxAllows = () => true;
		const ref = refIn(await readLines(), "https://ads.test/");
		answerGrant(true, () => {
			(frames.get(ADS) as Frame).url = "https://other.test/";
		});
		await expect(readFrameAt(ref)).resolves.toMatchObject({
			ok: false,
			error: `could not read the embedded page at ${ref}: domain="other.test" not allowed; run \`assist browser read --frame ${ref}\` to ask for access`,
		});
		expect(askedFor()).toEqual(["ads.test"]);
	});

	it("fails --frame on a ref that is not an iframe, or is gone, without asking", async () => {
		const lines = await readLines();
		for (const name of ["Save", "Buy"]) {
			const ref = refIn(lines, name);
			await expect(readFrameAt(ref)).resolves.toMatchObject({
				ok: false,
				error: `${ref} is not an iframe; --frame takes the ref of an iframe`,
			});
		}
		for (const ref of ["ref_999", "ref_gone1_2"])
			await expect(readFrameAt(ref)).resolves.toMatchObject({
				ok: false,
				error: expect.stringContaining("re-run `assist browser read`"),
			});
		expect(create).not.toHaveBeenCalled();
	});

	it("signs in to an embedded page with --frame, naming its host first without credentials", async () => {
		pay.document.body.innerHTML =
			"<input type='email' id='email'><input type='password' id='password'>";
		document.body.insertAdjacentHTML(
			"afterbegin",
			"<input type='email' id='outer'><input type='password' id='outer-password'>",
		);
		const frame = refIn(await readLines(), "https://pay.test/");
		const located = await run({ op: "signin", frame });
		expect(located).toMatchObject({
			ok: true,
			result: { host: location.hostname, filled: [] },
		});
		await expect(
			run({
				op: "signin",
				frame,
				host: location.hostname,
				username: "me@example.com",
				password: "hunter2",
			}),
		).resolves.toMatchObject({
			ok: true,
			result: { filled: ["username", "password"] },
		});
		const valueIn = (page: Document, id: string) =>
			(page.getElementById(id) as HTMLInputElement).value;
		expect(valueIn(pay.document, "email")).toBe("me@example.com");
		expect(valueIn(pay.document, "password")).toBe("hunter2");
		expect(valueIn(document, "outer")).toBe("");
		expect(valueIn(document, "outer-password")).toBe("");
	});

	describe("signing in to an embedded page from the preview pane", () => {
		const details = { username: "me@example.com", password: "hunter2" };
		let prompt: OpenPrompt | undefined;
		let hosts: (string | undefined)[];

		/** Opens the form for the page embedded at pay.test, beside a login form on the main page. */
		async function askToSignIn() {
			pay.document.body.innerHTML =
				"<form><input type='email' id='email'><input type='password' id='password'><button>Go</button></form>";
			document.body.insertAdjacentHTML(
				"afterbegin",
				"<input type='email' id='outer'><input type='password' id='outer-password'>",
			);
			const frame = refIn(await readLines(), "https://pay.test/");
			hosts = [];
			vi.useFakeTimers();
			const reply = runBrowserRequest(
				{ op: "signin-form", frame, untilAnswered: true },
				{
					trackPrompt: (opened) => {
						prompt = opened;
						return () => (prompt = undefined);
					},
					onGrant: ({ ask }) => ask?.signin && hosts.push(ask.signin.host),
				},
			);
			await vi.advanceTimersByTimeAsync(1_000);
			return { reply };
		}

		const valueIn = (page: Document, id: string) =>
			(page.getElementById(id) as HTMLInputElement | null)?.value;

		it("fills and submits only the embedded page's form", async () => {
			const submitted = vi.fn();
			const { reply } = await askToSignIn();
			pay.document
				.querySelector("form")
				?.addEventListener("submit", (event) => {
					event.preventDefault();
					submitted(
						valueIn(pay.document, "email"),
						valueIn(pay.document, "password"),
					);
					pay.document.body.innerHTML = "<p>Welcome</p>";
				});
			const sending = prompt?.submit?.(details);
			await vi.advanceTimersByTimeAsync(20_000);
			await sending;
			await expect(reply).resolves.toMatchObject({
				ok: true,
				result: { outcome: "signed-in" },
			});
			expect(submitted).toHaveBeenCalledExactlyOnceWith(
				details.username,
				details.password,
			);
			expect(valueIn(document, "outer")).toBe("");
			expect(valueIn(document, "outer-password")).toBe("");
		});

		it("fills nothing once the embedded page is on another site", async () => {
			const { reply } = await askToSignIn();
			(frames.get(PAY) as Frame).url = "https://other.test/";
			firefoxAllows = () => true;
			const sending = expect(prompt?.submit?.(details)).rejects.toThrow(
				/embedded page is no longer on .* \(it is on other\.test\), so nothing was filled/,
			);
			await vi.advanceTimersByTimeAsync(20_000);
			await sending;
			expect(valueIn(pay.document, "password")).toBe("");
			await prompt?.answer?.("deny");
			await expect(reply).resolves.toMatchObject({
				result: { outcome: "declined" },
			});
		});

		it("takes the embedded page closing for a sign-in", async () => {
			const { reply } = await askToSignIn();
			document.body.querySelector("#outer-password")?.remove();
			pay.document
				.querySelector("form")
				?.addEventListener("submit", (event) => {
					event.preventDefault();
					frames.delete(PAY);
				});
			const sending = prompt?.submit?.(details);
			await vi.advanceTimersByTimeAsync(20_000);
			await sending;
			await expect(reply).resolves.toMatchObject({
				result: { outcome: "signed-in" },
			});
		});
	});

	it("asks for the embedded site before signing in to it", async () => {
		embedAd();
		const frame = refIn(await readLines(), "https://ads.test/");
		answerGrant(false);
		await expect(run({ op: "signin", frame })).resolves.toEqual({
			ok: false,
			tabUrl: TAB.url,
			error: "assist was not allowed to act on ads.test",
		});
		expect(askedFor()).toEqual(["ads.test"]);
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
			{ type: BROWSER_BADGE_TYPE, action: "act", doing: "Paying" },
			{ frameId: 0 },
		);
		expect(onShop).not.toHaveBeenCalled();
		expect(onPay).not.toHaveBeenCalled();
	});

	describe("with the mouse", () => {
		let shades: ReturnType<typeof vi.spyOn>;
		let ref: string;
		let mouseAtClick: string[];
		let shadesAtClick: number[];

		const placeOnScreen = (page: Document, x: number, y: number) =>
			Object.assign(page.defaultView as Window, {
				mozInnerScreenX: x,
				mozInnerScreenY: y,
			});
		const payButton = () => pay.document.querySelector("button") as Element;
		const shownMouse = () => {
			const shade = shades.mock.results.at(-1)?.value as ShadowRoot;
			const mouse = shade.querySelector<SVGElement>(".mouse.shown");
			return mouse?.style.transform ?? "none";
		};
		const clickPay = () => run({ op: "click", ref });
		const messagesOfType = (type: string) =>
			sendMessage.mock.calls.filter(
				([, message]) => (message as { type: string }).type === type,
			);
		const breakMessage = (type: string, answer: () => Promise<unknown>) => {
			const api = (globalThis as unknown as { browser: { tabs: object } })
				.browser;
			const send = sendMessage;
			vi.stubGlobal("browser", {
				...api,
				tabs: {
					...api.tabs,
					sendMessage: (...args: Parameters<typeof send>) =>
						(args[1] as { type: string }).type === type
							? answer()
							: send(...args),
				},
			});
		};

		beforeEach(async () => {
			shades = vi.spyOn(Element.prototype, "attachShadow");
			placeOnScreen(document, 100, 80);
			placeOnScreen(shop.document, 182, 187);
			placeOnScreen(pay.document, 215, 290);
			payButton().getBoundingClientRect = () =>
				({ left: 20, top: 10, width: 80, height: 30 }) as DOMRect;
			mouseAtClick = [];
			payButton().addEventListener("click", () => {
				mouseAtClick.push(shownMouse());
				shadesAtClick = [mainDocument, shop.document, pay.document].map(
					(page) => page.querySelectorAll(SCAN_BADGE_TAG).length,
				);
			});
			ref = refIn(await readLines(), "Pay");
		});
		afterEach(() => {
			for (const key of ["mozInnerScreenX", "mozInnerScreenY"])
				delete (globalThis as unknown as Record<string, unknown>)[key];
		});

		it("glides one mouse, drawn by the main page, to an element in a nested page before the click", async () => {
			await expect(clickPay()).resolves.toMatchObject({ ok: true });
			expect(mouseAtClick).toEqual(["translate(175px, 235px) scale(1)"]);
			expect(shadesAtClick).toEqual([1, 0, 0]);
			expect(messagesOfType(BROWSER_MOUSE_TYPE)).toEqual([
				[TAB.id, expect.anything(), { frameId: 0 }],
			]);
		});

		it("waits for Firefox to report where the page is after the scroll", async () => {
			placeOnScreen(pay.document, 215, 900);
			payButton().scrollIntoView = () =>
				setTimeout(() => placeOnScreen(pay.document, 215, 290), 70);
			await clickPay();
			expect(mouseAtClick).toEqual(["translate(175px, 235px) scale(1)"]);
		});

		it("does not send the file to the page when aiming an upload", async () => {
			await run({
				op: "upload",
				ref,
				name: "a.txt",
				mime: "text/plain",
				base64: "AAEC",
			});
			expect(messagesOfType(BROWSER_AIM_TYPE)).toEqual([
				[
					TAB.id,
					{ type: BROWSER_AIM_TYPE, op: "upload", ref },
					{ frameId: PAY },
				],
			]);
		});

		it.each<[string, () => void]>([
			[
				"Firefox hides every position",
				() => {
					for (const page of [document, shop.document, pay.document])
						placeOnScreen(page, 0, 0);
				},
			],
			[
				"the element is outside the main page's viewport",
				() => placeOnScreen(pay.document, 215, 5_000),
			],
			[
				"the element has no box",
				() => {
					payButton().getBoundingClientRect = () =>
						({ left: 0, top: 0, width: 0, height: 0 }) as DOMRect;
				},
			],
			[
				"the tab is in the background",
				() => vi.spyOn(pay.document, "hidden", "get").mockReturnValue(true),
			],
			[
				"the embedded page cannot be asked",
				() =>
					breakMessage(BROWSER_AIM_TYPE, () => Promise.reject(new Error("no"))),
			],
			[
				"the main page never answers",
				() => breakMessage(BROWSER_MOUSE_TYPE, () => new Promise(() => {})),
			],
		])("still clicks, with no mouse, when %s", async (_why, arrange) => {
			arrange();
			await expect(clickPay()).resolves.toMatchObject({ ok: true });
			expect(mouseAtClick).toEqual(["none"]);
		});

		it("fails a disabled element with the same error, and no mouse", async () => {
			(payButton() as HTMLButtonElement).disabled = true;
			await expect(clickPay()).resolves.toMatchObject({
				ok: false,
				error: `${ref} is disabled`,
			});
			expect(messagesOfType(BROWSER_MOUSE_TYPE)).toEqual([]);
		});
	});

	it("caps the whole read, not each page", async () => {
		shop.document.body.innerHTML = "<button>b</button>".repeat(MAX_TREE_LINES);
		const lines = await readLines();
		expect(lines).toHaveLength(MAX_TREE_LINES + 1);
		expect(lines.at(-1)).toMatch(/^… stopped at 2000 lines/);
	});
});
