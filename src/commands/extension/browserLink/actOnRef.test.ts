// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { shopPageHtml } from "../fixtures/shopPageHtml";
import { actOnRef } from "./actOnRef";
import { buildElementTree } from "./buildElementTree";
import { createRefMap, type RefMap } from "./createRefMap";

let refs: RefMap;

function refOf(name: string): string {
	const { lines } = buildElementTree(document.body, refs, {
		interactive: true,
	});
	const line = lines.find((entry) => entry.includes(`"${name}"`));
	const ref = line?.match(/\[(ref_\d+)\]/)?.[1];
	if (!ref) throw new Error(`no ref for ${name} in\n${lines.join("\n")}`);
	return ref;
}

function recordEvents(target: EventTarget, types: string[]): string[] {
	const seen: string[] = [];
	for (const type of types)
		target.addEventListener(type, (event) =>
			seen.push(event instanceof KeyboardEvent ? `${type}:${event.key}` : type),
		);
	return seen;
}

const POINTER_TYPES = [
	"pointerover",
	"pointerenter",
	"mouseover",
	"mouseenter",
	"pointerdown",
	"mousedown",
	"focus",
	"pointerup",
	"mouseup",
	"click",
];

describe("actOnRef", () => {
	beforeEach(() => {
		document.body.innerHTML = shopPageHtml;
		refs = createRefMap();
	});

	it("clicks the element a ref names with a full pointer and mouse sequence", () => {
		const button = document.getElementById("buy") as HTMLButtonElement;
		const seen = recordEvents(button, POINTER_TYPES);
		actOnRef(refs, { op: "click", ref: refOf("Add to cart") });
		expect(seen).toEqual(POINTER_TYPES);
		expect(document.activeElement).toBe(button);
	});

	it("sends a bubbling, cancelable click with the primary button", () => {
		const onClick = vi.fn((event: MouseEvent) => event);
		document.body.addEventListener("click", onClick);
		actOnRef(refs, { op: "click", ref: refOf("Add to cart") });
		expect(onClick.mock.results[0].value).toMatchObject({
			bubbles: true,
			cancelable: true,
			button: 0,
			isTrusted: false,
		});
	});

	it("fails a stale ref with a message to re-run read", () => {
		const ref = refOf("Add to cart");
		document.getElementById("buy")?.remove();
		expect(() => actOnRef(refs, { op: "click", ref })).toThrow(
			`${ref} is not on the page any more; re-run \`assist browser read\``,
		);
	});

	it("fails a ref this page never handed out", () => {
		expect(() => actOnRef(refs, { op: "click", ref: "ref_99" })).toThrow(
			/re-run `assist browser read`/,
		);
	});

	it("refuses to click a disabled control", () => {
		expect(() =>
			actOnRef(refs, { op: "click", ref: refOf("Sold out") }),
		).toThrow(/is disabled/);
	});

	it("types through the native value setter and fires input then change", () => {
		const input = document.getElementById("q") as HTMLInputElement;
		let tracked = "";
		Object.defineProperty(input, "value", {
			configurable: true,
			get: () => tracked,
			set: (value: string) => {
				tracked = value;
			},
		});
		const seen = recordEvents(input, ["focus", "input", "change"]);
		const ref = refOf("Search");
		actOnRef(refs, { op: "type", ref, text: "usb cable" });
		expect(tracked).toBe("");
		expect(
			Object.getOwnPropertyDescriptor(
				HTMLInputElement.prototype,
				"value",
			)?.get?.call(input),
		).toBe("usb cable");
		expect(seen).toEqual(["focus", "input", "change"]);
	});

	it("types into a textarea", () => {
		actOnRef(refs, { op: "type", ref: refOf("Note"), text: "gift" });
		expect(document.querySelector("textarea")?.value).toBe("gift");
	});

	it("presses Enter and submits the form with --submit", () => {
		const input = document.getElementById("q") as HTMLInputElement;
		const seen = recordEvents(input, ["keydown", "keypress", "keyup"]);
		const onSubmit = vi.fn((event: Event) => event.preventDefault());
		document.getElementById("search")?.addEventListener("submit", onSubmit);
		actOnRef(refs, {
			op: "type",
			ref: refOf("Search"),
			text: "usb",
			submit: true,
		});
		expect(seen).toEqual(["keydown:Enter", "keypress:Enter", "keyup:Enter"]);
		expect(onSubmit).toHaveBeenCalledOnce();
	});

	it("does not submit when the page cancels the Enter keydown", () => {
		const input = document.getElementById("q") as HTMLInputElement;
		input.addEventListener("keydown", (event) => event.preventDefault());
		const onSubmit = vi.fn((event: Event) => event.preventDefault());
		document.getElementById("search")?.addEventListener("submit", onSubmit);
		actOnRef(refs, {
			op: "type",
			ref: refOf("Search"),
			text: "usb",
			submit: true,
		});
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("refuses to type into something that is not a text field", () => {
		expect(() =>
			actOnRef(refs, { op: "type", ref: refOf("Cart"), text: "x" }),
		).toThrow(/is not a text field/);
	});
});
