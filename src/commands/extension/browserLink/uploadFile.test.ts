// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRefMap, type RefMap } from "./createRefMap";
import { uploadFile } from "./uploadFile";

const bytes = Uint8Array.from({ length: 256 }, (_, i) => i);
const request = {
	op: "upload" as const,
	name: "test.pdf",
	mime: "application/pdf",
	base64: Buffer.from(bytes).toString("base64"),
};

class FakeTransfer {
	files: File[] = [];
	items = { add: (file: File) => this.files.push(file) };
}

function input(id: string): HTMLInputElement {
	const element = document.getElementById(id) as HTMLInputElement;
	Object.defineProperty(element, "files", { writable: true, value: [] });
	return element;
}

describe("uploadFile", () => {
	let refs: RefMap;

	beforeEach(() => {
		refs = createRefMap();
		// why: jsdom has no DataTransfer
		vi.stubGlobal("DataTransfer", FakeTransfer);
	});
	afterEach(() => vi.unstubAllGlobals());

	it("attaches the name, type and exact bytes, then fires input and change", async () => {
		document.body.innerHTML = "<input type=file id=a><input type=file id=b>";
		const target = input("b");
		const seen: string[] = [];
		for (const type of ["change", "input"])
			document.body.addEventListener(type, () =>
				seen.push(`${type}:${target.files?.[0].name}`),
			);
		await uploadFile(refs, { ...request, ref: refs.refFor(target) });
		const [file] = target.files as FileList;
		expect(file).toMatchObject({ name: "test.pdf", type: "application/pdf" });
		const read = await new Promise((resolve) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.readAsArrayBuffer(file);
		});
		expect(new Uint8Array(read as ArrayBuffer)).toEqual(bytes);
		expect(seen).toEqual(["input:test.pdf", "change:test.pdf"]);
	});

	it("uses the page's only file input without a ref, though hidden", async () => {
		document.body.innerHTML =
			"<input><div style='display:none'><input type=file id=a hidden></div>";
		const target = input("a");
		await uploadFile(refs, request);
		expect(target.files).toHaveLength(1);
	});

	it("finds the only file input in a shadow root", async () => {
		document.body.innerHTML = "<div id=host></div>";
		const root = document
			.getElementById("host")
			?.attachShadow({ mode: "open" }) as ShadowRoot;
		root.innerHTML = "<input type=file disabled>";
		await expect(uploadFile(refs, request)).rejects.toThrow(
			"ref_1 is disabled",
		);
	});

	it("says so when the page has no file input", async () => {
		document.body.innerHTML = "<input>";
		await expect(uploadFile(refs, request)).rejects.toThrow(
			"the page has no file input",
		);
	});

	it("lists a usable ref for each of several file inputs", async () => {
		document.body.innerHTML =
			"<label>Photo<input type=file id=a accept='image/*'></label><input type=file id=b name=doc hidden>";
		await expect(uploadFile(refs, request)).rejects.toThrow(
			[
				"the page has 2 file inputs; pass the ref of one:",
				'  [ref_1] "Photo" id="a" accept="image/*"',
				'  [ref_2] id="b" name="doc"',
			].join("\n"),
		);
		const target = input("b");
		await uploadFile(refs, { ...request, ref: "ref_2" });
		expect(target.files).toHaveLength(1);
	});

	it("refuses a ref that is not a file input, or is gone", async () => {
		document.body.innerHTML = "<input id=a>";
		const ref = refs.refFor(document.getElementById("a") as Element);
		await expect(uploadFile(refs, { ...request, ref })).rejects.toThrow(
			`${ref} is not a file input`,
		);
		await expect(
			uploadFile(refs, { ...request, ref: "ref_9" }),
		).rejects.toThrow(/re-run/);
	});
});
