import type { ViewerImage } from "../types";

export function ImageTile({
	image: { file, width, height, unread },
	onSelect,
}: {
	image: ViewerImage;
	onSelect: () => void;
}) {
	return (
		<button
			type="button"
			className="tile"
			style={{ aspectRatio: `${width} / ${height}` }}
			aria-label={`View image, ${width} by ${height}${unread ? ", not yet read" : ""}`}
			onClick={onSelect}
		>
			<img
				src={`/images/${file}`}
				alt=""
				width={width}
				height={height}
				loading="lazy"
				decoding="async"
			/>
			{unread && <span className="unread">Not read</span>}
		</button>
	);
}
