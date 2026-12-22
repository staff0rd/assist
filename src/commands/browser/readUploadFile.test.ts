import { mkdtempSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MAX_UPLOAD_BYTES } from "../extension/browserLink/types";
import { readUploadFile } from "./readUploadFile";

describe("readUploadFile", () => {
	let dir: string;
	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "assist-upload-"));
	});
	afterEach(() => rmSync(dir, { recursive: true }));

	it.each([
		["Report.PDF", "application/pdf"],
		["data.unknown", ""],
	])("reads the name, type and bytes of %s", (name, mime) => {
		const bytes = Buffer.from([0, 255, 10, 128]);
		writeFileSync(join(dir, name), bytes);
		expect(readUploadFile(join(dir, name))).toEqual({
			name,
			mime,
			base64: bytes.toString("base64"),
			size: 4,
		});
	});

	it("names a file it cannot read", () => {
		const missing = join(dir, "missing.pdf");
		expect(() => readUploadFile(missing)).toThrow(`cannot read ${missing}`);
		expect(() => readUploadFile(dir)).toThrow(`cannot read ${dir}: not a file`);
	});

	it("takes a file at the size limit and refuses one over it", () => {
		const path = join(dir, "big.bin");
		writeFileSync(path, "");
		truncateSync(path, MAX_UPLOAD_BYTES);
		expect(readUploadFile(path).size).toBe(MAX_UPLOAD_BYTES);
		truncateSync(path, MAX_UPLOAD_BYTES * 1.5);
		expect(() => readUploadFile(path)).toThrow(
			`${path} is 30.0 MB, over the 20.0 MB upload limit`,
		);
	});
});
