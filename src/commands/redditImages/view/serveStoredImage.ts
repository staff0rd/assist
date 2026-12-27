import { readFile } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import { extname } from "node:path";
import { imageIndex } from "../imageIndex";
import { storedImages } from "../storedImages";

const CONTENT_TYPES: Record<string, string> = {
	".jpg": "image/jpeg",
	".png": "image/png",
	".webp": "image/webp",
};

/** Sends the image the index lists under exactly this name, or a 404. */
export async function serveStoredImage(
	file: string,
	res: ServerResponse,
): Promise<void> {
	const type = CONTENT_TYPES[extname(file)];
	const image = storedImages
		.list(imageIndex.load())
		.find((stored) => stored.file === file);
	if (!type || !image) {
		res.writeHead(404);
		res.end();
		return;
	}
	const body = await readFile(storedImages.pathOf(image));
	res.writeHead(200, {
		"Content-Type": type,
		// why: files are named by their hash, so a name's content never changes
		"Cache-Control": "private, max-age=31536000, immutable",
	});
	res.end(body);
}
