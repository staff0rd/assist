import type { ViewerImage } from "../types";

export type ImageFilter = {
	title: string;
	minShortSide: number;
	unreadOnly: boolean;
};

export function filterImages(
	images: ViewerImage[],
	{ title, minShortSide, unreadOnly }: ImageFilter,
): ViewerImage[] {
	const wanted = title.trim().toLowerCase();
	return images.filter(
		({ postTitle, width, height, unread }) =>
			postTitle.toLowerCase().includes(wanted) &&
			Math.min(width, height) >= minShortSide &&
			(unread || !unreadOnly),
	);
}
