import { useState } from "react";
import { countImages } from "./countImages";
import { EnlargedImage } from "./EnlargedImage";
import { FilterControls } from "./FilterControls";
import { filterImages, type ImageFilter } from "./filterImages";
import { Gallery } from "./Gallery";
import { groupByPost } from "./groupByPost";
import { useImages } from "./useImages";

function countMatches(shown: number, total: number): string {
	return total === 0 ? countImages(0) : `${shown} of ${countImages(total)}`;
}

export function Viewer() {
	const loaded = useImages();
	const [filter, setFilter] = useState<ImageFilter>({
		title: "",
		minShortSide: 0,
		unreadOnly: false,
	});
	const [selected, setSelected] = useState<number>();
	const images = loaded.state === "loaded" ? loaded.images : [];
	const posts = groupByPost(filterImages(images, filter));
	const shown = posts.flatMap((post) => post.images);
	return (
		<>
			<header>
				<h1>Reddit images</h1>
				<FilterControls
					filter={filter}
					onChange={(change) => setFilter({ ...filter, ...change })}
				/>
				<span className="count" role="status">
					{loaded.state === "loaded" &&
						countMatches(shown.length, images.length)}
				</span>
			</header>
			<main>
				<Gallery
					loaded={loaded}
					posts={posts}
					onSelect={(image) => setSelected(shown.indexOf(image))}
				/>
			</main>
			{selected !== undefined && (
				<EnlargedImage
					images={shown}
					at={selected}
					onMove={setSelected}
					onClose={() => setSelected(undefined)}
				/>
			)}
		</>
	);
}
