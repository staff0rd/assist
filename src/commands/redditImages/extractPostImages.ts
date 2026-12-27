import { tagAttributes } from "./tagAttributes";

export type PostImage = {
	sourceUrl: string;
	postUrl: string;
	postTitle: string;
};

// why: a serialised attribute value may contain ">", and shreddit-post-* are other elements
const POST =
	/<shreddit-post(?=[\s>])((?:"[^"]*"|[^">])*)>(.*?)<\/shreddit-post>/gs;
const IMG = /<img(?=[\s>])((?:"[^"]*"|[^">])*)>/g;
// why: award and avatar art on the same host sits in subfolders
const ORIGINAL = /^https:\/\/i\.redd\.it\/[\w-]+\.(?:jpe?g|png|webp)$/i;

const PREVIEW = /^https:\/\/preview\.redd\.it\/(?:[^?]*-)?(\w+\.\w+)(?:\?|$)/;

/** Files whose previews state an original under `minSize`, which saves downloading them. */
function smallFiles(
	images: Record<string, string>[],
	minSize: number,
): Set<string> {
	return new Set(
		images
			.filter(
				({ width, height }) =>
					Math.min(Number(width), Number(height)) < minSize,
			)
			.flatMap(
				(image) =>
					PREVIEW.exec(image.src ?? image["data-lazy-src"] ?? "")?.[1] ?? [],
			),
	);
}

function originalsIn(
	post: Record<string, string>,
	body: string,
	minSize: number,
): string[] {
	const images = [...body.matchAll(IMG)].map(([, tag]) => tagAttributes(tag));
	const small = smallFiles(images, minSize);
	const sources = [post["content-href"], ...images.map(({ src }) => src)];
	return [...new Set(sources)].filter(
		(url) =>
			url !== undefined &&
			ORIGINAL.test(url) &&
			!small.has(new URL(url).pathname.slice(1)),
	);
}

/** The feed's posts and, for each r/whatthefrockk one, its original images not stated to be under `minSize`. */
export function extractPostImages(
	html: string,
	minSize: number,
): {
	posts: number;
	images: PostImage[];
} {
	const posts = [...html.matchAll(POST)]
		.map(([, tag, body]) => ({ post: tagAttributes(tag), body }))
		.filter(
			({ post }) =>
				post["subreddit-name"]?.toLowerCase() === "whatthefrockk" &&
				post.permalink?.startsWith("/r/whatthefrockk/comments/"),
		);
	const images = posts.flatMap(({ post, body }) =>
		originalsIn(post, body, minSize).map((sourceUrl) => ({
			sourceUrl,
			postUrl: new URL(post.permalink, "https://www.reddit.com").href,
			postTitle: post["post-title"] ?? "",
		})),
	);
	return { posts: posts.length, images };
}
