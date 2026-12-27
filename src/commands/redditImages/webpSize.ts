import type { ImageSize } from "./types";

export function webpSize(bytes: Buffer): ImageSize | undefined {
	const extension = "webp";
	const format = bytes.toString("latin1", 12, 16);
	if (format === "VP8X")
		return {
			extension,
			width: bytes.readUIntLE(24, 3) + 1,
			height: bytes.readUIntLE(27, 3) + 1,
		};
	if (format === "VP8 ")
		return {
			extension,
			width: bytes.readUInt16LE(26) & 0x3fff,
			height: bytes.readUInt16LE(28) & 0x3fff,
		};
	if (format !== "VP8L") return undefined;
	const packed = bytes.readUInt32LE(21);
	return {
		extension,
		width: (packed & 0x3fff) + 1,
		height: ((packed >>> 14) & 0x3fff) + 1,
	};
}
