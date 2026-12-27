import type { ViewerImage } from "../types";

export function ImageTile({
	image: { file, width, height, unread },
}: {
	image: ViewerImage;
}) {
	return (
		<div className="tile" style={{ aspectRatio: `${width} / ${height}` }}>
			<img
				src={`/images/${file}`}
				alt={`${width} by ${height}`}
				width={width}
				height={height}
				loading="lazy"
				decoding="async"
			/>
			{unread && <span className="unread">Not read</span>}
		</div>
	);
}
