import { classifyPage } from "./classifyPage";
import { CollectionStopError } from "./CollectionStopError";
import { extractPostImages, type PostImage } from "./extractPostImages";
import { pageEvidence } from "./pageEvidence";
import { inspect, type PageFailure } from "./pageFailure";
import { safeRedditUrl } from "./safeRedditUrl";

export function readFeedPage(
	{ url, html }: { url: string; html: string },
	minSize: number,
): PostImage[] {
	const evidence = pageEvidence(html, url);
	function stop(
		kind: CollectionStopError["kind"],
		reason: PageFailure["reason"],
		nextAction: PageFailure["nextAction"] = inspect,
		interaction: PageFailure["interaction"] = "unknown",
	): never {
		throw new CollectionStopError(kind, reason, url, {
			...evidence,
			at: Date.now(),
			url: safeRedditUrl(url),
			
			reason,
			nextAction,
			interaction,
		});
	}
	const decision = classifyPage(evidence,url);
	if (decision) stop(...decision);
	const { posts, images } = extractPostImages(
		html.replace(/<script\b.*?<\/script>/gis, ""),
		minSize,
	);
	if (!posts)
		stop("no-posts", "the Reddit feed had no matching posts", "Retry later.");
	return images;
}
