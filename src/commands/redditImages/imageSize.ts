import { jpegSize } from "./jpegSize";
import type { ImageSize } from "./types";
import { webpSize } from "./webpSize";

/** The format and size in pixels an image's own header gives, or undefined when it is not a JPEG, PNG or WebP. */
export function imageSize(bytes: Buffer): ImageSize | undefined {
	if (bytes.length < 30) return undefined;
	if (bytes.readUInt16BE(0) === 0xffd8) return jpegSize(bytes);
	if (bytes.toString("latin1", 1, 4) === "PNG")
		return {
			extension: "png",
			width: bytes.readUInt32BE(16),
			height: bytes.readUInt32BE(20),
		};
	if (
		bytes.toString("latin1", 0, 4) === "RIFF" &&
		bytes.toString("latin1", 8, 12) === "WEBP"
	)
		return webpSize(bytes);
	return undefined;
}
