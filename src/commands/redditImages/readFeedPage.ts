import { classifyPage } from "./classifyPage";
import { extractPostImages, type PostImage } from "./extractPostImages";
import { pageEvidence } from "./pageEvidence";
import { pageStop } from "./pageStop";

/** The images on a loaded feed page; throws unless it is confirmed to be the signed-out feed, with posts. */
export function readFeedPage(
	{ url, html }: { url: string; html: string },
	minSize: number,
): PostImage[] {
	const evidence = pageEvidence(html, url);
	const decision = classifyPage(evidence, url);
	if (decision) throw pageStop(evidence, url, ...decision);
	const { posts, images } = extractPostImages(
		html.replace(/<script\b.*?<\/script>/gis, ""),
		minSize,
	);
	if (!posts)
		throw pageStop(
			evidence,
			url,
			"no-posts",
			"the Reddit feed had no matching posts",
			"Retry later.",
		);
	return images;
}
