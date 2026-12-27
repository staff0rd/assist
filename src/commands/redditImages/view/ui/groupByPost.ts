import type { ViewerImage } from "../types";

type Post = { url: string; title: string; images: ViewerImage[] };

/** One entry per post, the latest stored first. */
export function groupByPost(images: ViewerImage[]): Post[] {
	const posts = new Map<string, Post>();
	for (const image of images) {
		const { postUrl: url, postTitle: title } = image;
		const post = posts.get(url) ?? { url, title, images: [] };
		post.images.push(image);
		posts.set(url, post);
	}
	return [...posts.values()].reverse();
}
