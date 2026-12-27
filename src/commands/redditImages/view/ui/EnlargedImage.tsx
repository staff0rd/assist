import { useEffect, useRef } from "react";
import type { ViewerImage } from "../types";
import { useArrowKeys } from "./useArrowKeys";
import { ZoomableImage } from "./ZoomableImage";

export function EnlargedImage({
	images,
	at,
	onMove,
	onClose,
}: {
	images: ViewerImage[];
	at: number;
	onMove: (at: number) => void;
	onClose: () => void;
}) {
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => dialog.current?.showModal(), []);
	const move = (by: number) =>
		onMove((at + by + images.length) % images.length);
	useArrowKeys(move);
	const image = images[at];
	return (
		<dialog ref={dialog} aria-label="Image viewer" onClose={onClose}>
			<ZoomableImage key={image.file} image={image} />
			<footer>
				<div className="caption">
					{image.postTitle || "Untitled post"}
					<small>
						{at + 1} of {images.length} · {image.width} × {image.height} ·{" "}
						<a href={image.postUrl} target="_blank" rel="noreferrer">
							Open post on Reddit
						</a>
					</small>
				</div>
				<button type="button" onClick={() => move(-1)}>
					Previous
				</button>
				<button type="button" onClick={() => move(1)}>
					Next
				</button>
				<button type="button" onClick={() => dialog.current?.close()}>
					Close
				</button>
			</footer>
		</dialog>
	);
}
