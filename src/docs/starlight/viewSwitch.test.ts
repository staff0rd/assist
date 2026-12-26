// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { docsView } from "./docsView";
import { showDocsChanges } from "./showDocsChanges";

const page = { id: "config", version: "c1", href: "/config/", label: "Config" };

const body = `
	<p id="intro">intro</p>
	<p id="reworded" class="assist-diff-reworded">a <del class="assist-diff-del">b</del><ins class="assist-diff-ins">c</ins></p>
	<p id="old" class="assist-diff-removed">old</p>
	<p id="after">after</p>
	<ul><li id="kept">kept</li><li id="last" class="assist-diff-removed">last</li></ul>
	<p id="gone" class="assist-diff-removed">gone</p>
	<p id="new" class="assist-diff-added">new</p>`;

const blockHeight = 100;
const isHidden = (element: Element) =>
	docsView.isResult(document) &&
	element.closest(".assist-diff-removed") !== null;

let scrolled = 0;

function boxOf(element: Element): DOMRect {
	const blocks = [...document.querySelectorAll("p,li")].filter(
		(block) => !isHidden(block),
	);
	const top = blocks.indexOf(element) * blockHeight - scrolled;
	return new DOMRect(0, top, 10, blockHeight);
}

function open(html = body) {
	document.documentElement.removeAttribute("data-assist-docs-view");
	const restore = document.createElement("script");
	restore.textContent = docsView.restoreScript;
	document.head.append(restore);
	document.head.innerHTML = `
		<meta name="assist-docs-page" content="config">
		<meta name="assist-docs-changes" content='${JSON.stringify([page])}'>`;
	document.body.innerHTML = `
		<starlight-toc><a href="#kept-heading"></a><a href="#gone-heading"></a></starlight-toc>
		<div class="sl-markdown-content">${html}</div>`;
	showDocsChanges(document, vi.fn());
}

function press(label: string) {
	[...document.querySelectorAll("button")]
		.find((button) => [button.textContent, button.ariaLabel].includes(label))
		?.click();
}

function pressedView() {
	return document.querySelector('.assist-diff-view [aria-pressed="true"]')
		?.textContent;
}

const barText = () => document.querySelector(".assist-diff-nav")?.textContent;
const topOf = (id: string) =>
	document.getElementById(id)?.getBoundingClientRect().top;

beforeEach(() => {
	scrolled = 0;
	Element.prototype.scrollIntoView = vi.fn();
	vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
		function box(this: Element) {
			return boxOf(this);
		},
	);
	vi.spyOn(Element.prototype, "getClientRects").mockImplementation(
		function boxes(this: Element) {
			return (isHidden(this) ? [] : [boxOf(this)]) as unknown as DOMRectList;
		},
	);
	vi.spyOn(globalThis, "scrollBy").mockImplementation(((
		by: number | ScrollToOptions,
		y?: number,
	) => {
		scrolled += typeof by === "number" ? (y ?? 0) : (by.top ?? 0);
	}) as typeof globalThis.scrollBy);
});

afterEach(() => {
	vi.restoreAllMocks();
	localStorage.clear();
	sessionStorage.clear();
	document.documentElement.removeAttribute("data-assist-docs-view");
	document.head.replaceChildren();
	document.body.replaceChildren();
});

describe("viewSwitch", () => {
	it("opens on Changes and keeps the chosen view on the next load", () => {
		open();
		expect(pressedView()).toBe("Changes");
		press("Result");
		expect(pressedView()).toBe("Result");
		open();
		expect(pressedView()).toBe("Result");
		expect(docsView.isResult(document)).toBe(true);
		press("Changes");
		open();
		expect(pressedView()).toBe("Changes");
		expect(docsView.isResult(document)).toBe(false);
	});

	it("leaves the changed blocks' HTML alone", () => {
		open();
		const html = () =>
			document.querySelector(".sl-markdown-content")?.innerHTML;
		const before = html();
		press("Result");
		expect(html()).toBe(before);
	});

	it("keeps done changes done across views and loads", () => {
		open();
		press("Next change");
		press("Mark done and go to next change");
		expect(barText()).toContain("3 left on 1 page");
		press("Result");
		expect(barText()).toContain("3 left on 1 page");
		open();
		expect(barText()).toContain("3 left on 1 page");
		press("Mark done and go to next change");
		press("Mark done and go to next change");
		press("Changes");
		open();
		expect(barText()).toContain("2 left on 1 page");
	});

	it("keeps the text being read in place", () => {
		open();
		scrolled = 250;
		const before = topOf("after");
		press("Result");
		expect(topOf("after")).toBe(before);
		press("Changes");
		expect(topOf("after")).toBe(before);
	});

	it("holds the current change in place when it is on screen", () => {
		open();
		press("Previous change");
		scrolled = 150;
		const before = topOf("new");
		press("Result");
		expect(topOf("new")).toBe(before);
	});

	it("outlines the rendered block of a change in Result", () => {
		open();
		press("Result");
		press("Previous change");
		const added = document.getElementById("new");
		expect(vi.mocked(added?.scrollIntoView)?.mock.contexts).toEqual([added]);
		expect(added?.classList.contains("assist-diff-focus")).toBe(true);
	});

	it("goes to where removed text was in Result", () => {
		open();
		press("Result");
		press("Next change");
		press("Next change");
		expect(barText()).toContain("change 2 of 4");
		expect(topOf("after")).toBe(globalThis.innerHeight / 2);
		press("Next change");
		expect(barText()).toContain("change 3 of 4");
		expect(topOf("kept")).toBe(globalThis.innerHeight / 2 - blockHeight);
	});

	it("marks removed headings on the contents list", () => {
		open(`
			<div><h2 id="kept-heading">Kept</h2></div>
			<div><h2 id="gone-heading" class="assist-diff-removed">Gone</h2></div>`);
		const marked = document.querySelectorAll("[data-assist-removed-heading]");
		expect([...marked].map((link) => link.getAttribute("href"))).toEqual([
			"#gone-heading",
		]);
	});
});
