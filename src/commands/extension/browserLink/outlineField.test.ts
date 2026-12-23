// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { actOnRef } from "./actOnRef";
import { createRefMap, type RefMap } from "./createRefMap";
import { SCAN_BADGE_TAG } from "./scanBadge/buildScanBadge";
import { showScanBadge } from "./scanBadge/showScanBadge";

const upload = {
	op: "upload" as const,
	name: "test.pdf",
	mime: "application/pdf",
	base64: "AAEC",
};

class FakeTransfer {
	files: File[] = [];
	items = { add: (file: File) => this.files.push(file) };
}

let refs: RefMap;
let field: HTMLInputElement;
let submitted: ReturnType<typeof vi.fn<(event: Event) => void>>;
let shade: ShadowRoot;

function useField(selector: string): void {
	field = document.querySelector(selector) as HTMLInputElement;
	field.getBoundingClientRect = () =>
		({ left: 100, top: 200, width: 300, height: 40 }) as DOMRect;
}

const outlines = () => [...shade.querySelectorAll<HTMLElement>(".outline")];
const mouseShown = () => shade.querySelector(".mouse.shown") !== null;

const type = (submit?: boolean) =>
	actOnRef(refs, { op: "type", ref: refs.refFor(field), text: "usb", submit });

describe("typing and uploading with the mouse", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		// why: jsdom has no DataTransfer
		vi.stubGlobal("DataTransfer", FakeTransfer);
		const attachShadow = vi.spyOn(Element.prototype, "attachShadow");
		delete (globalThis as Record<string, unknown>).__assistScanBadge;
		document.querySelector(SCAN_BADGE_TAG)?.remove();
		document.body.innerHTML = "<form><input id=q><input type=file></form>";
		submitted = vi.fn((event: Event) => event.preventDefault());
		document.querySelector("form")?.addEventListener("submit", submitted);
		Object.defineProperty(
			document.querySelector("[type=file]") as Element,
			"files",
			{ writable: true, value: [] },
		);
		refs = createRefMap();
		useField("#q");
		showScanBadge({ acting: true });
		shade = attachShadow.mock.results[0].value as ShadowRoot;
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it.each([
		[undefined, 0],
		[true, 1],
	])(
		"glides to the field, outlines it, then types (submit: %s)",
		async (submit, submits) => {
			const done = type(submit);
			expect(mouseShown()).toBe(true);
			await vi.advanceTimersByTimeAsync(400);
			expect(outlines()).toHaveLength(0);
			await vi.advanceTimersByTimeAsync(100);
			expect(outlines()[0].style).toMatchObject({
				left: "95px",
				top: "195px",
				width: "310px",
				height: "50px",
			});
			expect(shade.querySelector(".ripple")).toBeNull();
			expect(field.value).toBe("");
			await vi.advanceTimersByTimeAsync(150);
			await done;
			expect(field.value).toBe("usb");
			expect(submitted).toHaveBeenCalledTimes(submits);
			expect(outlines()).toHaveLength(1);
			await vi.advanceTimersByTimeAsync(1_000);
			expect(outlines()).toHaveLength(0);
			expect(mouseShown()).toBe(true);
		},
	);

	it("outlines a visible file input before attaching the file", async () => {
		useField("[type=file]");
		const done = actOnRef(refs, { ...upload, ref: refs.refFor(field) });
		await vi.advanceTimersByTimeAsync(500);
		expect(outlines()).toHaveLength(1);
		expect(field.files).toHaveLength(0);
		await vi.advanceTimersByTimeAsync(150);
		await done;
		expect(field.files).toHaveLength(1);
	});

	it("attaches to a hidden file input at once, with no mouse or outline", async () => {
		useField("[type=file]");
		field.style.display = "none";
		await actOnRef(refs, upload);
		expect(field.files).toHaveLength(1);
		expect(mouseShown()).toBe(false);
		expect(outlines()).toHaveLength(0);
	});

	it("types at once in a background tab, with no outline", async () => {
		vi.spyOn(document, "hidden", "get").mockReturnValue(true);
		await type();
		expect(field.value).toBe("usb");
		expect(outlines()).toHaveLength(0);
	});

	it("outlines without a glide or fade under reduced motion", async () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		const done = type();
		expect(outlines()[0].className).toBe("outline still");
		await vi.advanceTimersByTimeAsync(150);
		await done;
		expect(field.value).toBe("usb");
	});

	it("keeps one outline when the same field is typed into again", async () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		for (let turn = 0; turn < 2; turn++) {
			const done = type();
			await vi.advanceTimersByTimeAsync(150);
			await done;
		}
		expect(outlines()).toHaveLength(1);
	});

	it.each(["#q", "[type=file]"])(
		"fails when %s is disabled during the glide",
		async (selector) => {
			useField(selector);
			const ref = refs.refFor(field);
			const failed = expect(
				selector === "#q" ? type() : actOnRef(refs, { ...upload, ref }),
			).rejects.toThrow(`${ref} is disabled`);
			await vi.advanceTimersByTimeAsync(200);
			field.disabled = true;
			await vi.advanceTimersByTimeAsync(600);
			await failed;
			expect(field.value).toBe("");
		},
	);

	it("fails a disabled field before moving the mouse", async () => {
		field.disabled = true;
		await expect(type()).rejects.toThrow(/is disabled/);
		expect(mouseShown()).toBe(false);
	});
});
