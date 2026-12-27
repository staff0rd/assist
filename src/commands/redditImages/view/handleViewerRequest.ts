import type { IncomingMessage, ServerResponse } from "node:http";
import { createBundleHandler } from "../../../shared/createBundleHandler";
import {
	createHtmlHandler,
	createRouteHandler,
	parseRoute,
	respondJson,
} from "../../../shared/web";
import { imageIndex } from "../imageIndex";
import { storedImages } from "../storedImages";
import { serveStoredImage } from "./serveStoredImage";
import type { ViewerImage } from "./types";
import { viewerHtml } from "./viewerHtml";

function listImages(): ViewerImage[] {
	return storedImages.list(imageIndex.load()).map((image) => ({
		file: image.file,
		width: image.width,
		height: image.height,
		postUrl: image.postUrl,
		postTitle: image.postTitle,
		unread: storedImages.isUnserved(image),
	}));
}

const handleRoute = createRouteHandler({
	"GET /": createHtmlHandler(viewerHtml),
	"GET /bundle.js": createBundleHandler(
		import.meta.url,
		"commands/redditImages/view/bundle.js",
	),
	"GET /bundle.css": createBundleHandler(
		import.meta.url,
		"commands/redditImages/view/bundle.css",
		"text/css",
	),
	"GET /api/images": (_req, res) => {
		res.setHeader("Cache-Control", "no-store");
		respondJson(res, 200, listImages());
	},
});

export async function handleViewerRequest(
	req: IncomingMessage,
	res: ServerResponse,
	port: number,
): Promise<void> {
	const { method, pathname } = parseRoute(req, port);
	const file = /^\/images\/([^/]+)$/.exec(pathname)?.[1];
	if (method === "GET" && file) await serveStoredImage(file, res);
	else await handleRoute(req, res, port);
}
