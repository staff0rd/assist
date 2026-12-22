import { readFileSync, statSync } from "node:fs";
import { basename } from "node:path";
import { MAX_UPLOAD_BYTES } from "../extension/browserLink/types";
import { uploadMimeType } from "./uploadMimeType";

const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function assertFits(path: string, size: number): void {
	if (size > MAX_UPLOAD_BYTES)
		throw new Error(
			`${path} is ${megabytes(size)}, over the ${megabytes(MAX_UPLOAD_BYTES)} upload limit`,
		);
}

function readable<T>(path: string, read: () => T): T {
	try {
		return read();
	} catch (error) {
		throw new Error(`cannot read ${path}: ${(error as Error).message}`);
	}
}

export function readUploadFile(path: string) {
	const stat = readable(path, () => statSync(path));
	if (!stat.isFile()) throw new Error(`cannot read ${path}: not a file`);
	assertFits(path, stat.size);
	const bytes = readable(path, () => readFileSync(path));
	return {
		name: basename(path),
		mime: uploadMimeType(path),
		base64: bytes.toString("base64"),
		size: bytes.length,
	};
}
