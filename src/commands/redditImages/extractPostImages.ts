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

function originalsIn(post: Record<string, string>, body: string): string[] {
	const sources = [...body.matchAll(IMG)].map(
		([, attributes]) => tagAttributes(attributes).src,
	);
	return [...new Set([post["content-href"], ...sources])].filter(
		(url) => url !== undefined && ORIGINAL.test(url),
	);
}

/** The feed's posts and, for each r/whatthefrockk one, its original images. */
export function extractPostImages(html: string): {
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
		originalsIn(post, body).map((sourceUrl) => ({
			sourceUrl,
			postUrl: new URL(post.permalink, "https://www.reddit.com").href,
			postTitle: post["post-title"] ?? "",
		})),
	);
	return { posts: posts.length, images };
}
