import { countImages } from "./countImages";
import { Message } from "./Message";
import { groupByPost } from "./groupByPost";
import { PostSection } from "./PostSection";
import { useImages } from "./useImages";

function Gallery({ loaded }: { loaded: ReturnType<typeof useImages> }) {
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
	return groupByPost(loaded.images).map((post) => (
		<PostSection key={post.url} {...post} />
	));
}

export function Viewer() {
	const loaded = useImages();
	return (
		<>
			<header>
				<h1>Reddit images</h1>
				<span className="count" role="status">
					{loaded.state === "loaded" && countImages(loaded.images.length)}
				</span>
			</header>
			<main>
				<Gallery loaded={loaded} />
			</main>
		</>
	);
}
