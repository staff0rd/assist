import type { ViewerImage } from "../types";
import { countImages } from "./countImages";
import { ImageTile } from "./ImageTile";

export function PostSection({
	url,
	title,
	images,
	onSelect,
}: {
	url: string;
	title: string;
	images: ViewerImage[];
	onSelect: (image: ViewerImage) => void;
}) {
	const link = { href: url, target: "_blank", rel: "noreferrer" };
	return (
		<section>
			<h2>
				<a {...link}>{title || "Untitled post"}</a>
			</h2>
			<p className="meta">
				{countImages(images.length)} · <a {...link}>Open post on Reddit</a>
			</p>
			<div className="row">
				{images.map((image) => (
					<ImageTile
						key={image.file}
						image={image}
						onSelect={() => onSelect(image)}
					/>
				))}
			</div>
		</section>
	);
}
