import type { ViewerImage } from "../types";
import type { groupByPost } from "./groupByPost";
import { Message } from "./Message";
import { PostSection } from "./PostSection";
import type { useImages } from "./useImages";

export function Gallery({
	loaded,
	posts,
	onSelect,
}: {
	loaded: ReturnType<typeof useImages>;
	posts: ReturnType<typeof groupByPost>;
	onSelect: (image: ViewerImage) => void;
}) {
	if (loaded.state === "loading") return null;
	if (loaded.state === "failed")
		return (
			<Message title="Could not load the images">
				{loaded.reason ? (
					<>The viewer {loaded.reason}. Fix that, then reload this page.</>
				) : (
					<>
						The viewer may have stopped. Run{" "}
						<code>assist reddit-images view</code> again, then reload this page.
					</>
				)}
			</Message>
		);
	if (loaded.images.length === 0)
		return (
			<Message title="No images stored yet">
				Run <code>assist reddit-images read</code> to collect some, then reload
				this page.
			</Message>
		);
	if (posts.length === 0)
		return (
			<Message title="No images match">
				Change the title, size or read filter.
			</Message>
		);
	return posts.map((post) => (
		<PostSection key={post.url} {...post} onSelect={onSelect} />
	));
}
