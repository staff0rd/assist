import { describe, expect, it } from "vitest";
import { imageSize } from "./imageSize";

function padded(...parts: (string | number[])[]): Buffer {
	const bytes = Buffer.concat(
		parts.map((part) =>
			typeof part === "string"
				? Buffer.from(part, "latin1")
				: Buffer.from(part),
		),
	);
	return Buffer.concat([bytes, Buffer.alloc(40)]);
}

describe("imageSize", () => {
	it("reads a JPEG's frame header past its other segments", () => {
		const bytes = padded(
			[0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xc4, 0, 3, 9],
			[0xff, 0xff, 0xc2, 0, 17, 8, 0x08, 0xca, 0x05, 0xdc],
		);
		expect(imageSize(bytes)).toEqual({
			extension: "jpg",
			width: 1500,
			height: 2250,
		});
	});

	it("reads a PNG", () => {
		const bytes = padded(
			"\x89PNG\r\n\x1a\n",
			[0, 0, 0, 13],
			"IHDR",
			[0, 0, 3, 0x36, 0, 0, 4, 0xf0],
		);
		expect(imageSize(bytes)).toEqual({
			extension: "png",
			width: 822,
			height: 1264,
		});
	});

	it.each([
		["VP8X", [10, 0, 0, 0, 0, 0, 0, 0, 0x37, 4, 0, 0x7f, 7, 0]],
		["VP8 ", [0, 0, 0, 0, 0, 0, 0, 0x9d, 1, 0x2a, 0x38, 4, 0x80, 7]],
		["VP8L", [0, 0, 0, 0, 0x2f, 0x37, 0xc4, 0xdf, 1]],
	])("reads a %s WebP", (format, header) => {
		const bytes = padded("RIFF", [0, 0, 0, 0], "WEBP", format, header);
		expect(imageSize(bytes)).toEqual({
			extension: "webp",
			width: 1080,
			height: 1920,
		});
	});

	it("does not recognise other files", () => {
		expect(imageSize(padded("GIF89a"))).toBeUndefined();
		expect(imageSize(Buffer.from("x"))).toBeUndefined();
	});
});
