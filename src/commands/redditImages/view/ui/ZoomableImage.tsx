import { type CSSProperties, type MouseEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ViewerImage } from "../types";

export function ZoomableImage({
	image: { file, width, height },
}: {
	image: ViewerImage;
}) {
	const stage = useRef<HTMLDivElement>(null);
	const [fullSize, setFullSize] = useState(false);

	const toggle = ({ currentTarget, clientX, clientY }: MouseEvent) => {
		const box = currentTarget.getBoundingClientRect();
		// The clicked point can only be scrolled to once the image has its new size.
		flushSync(() => setFullSize(!fullSize));
		const view = stage.current;
		if (!view) return;
		const x = (clientX - box.left) / box.width;
		const y = (clientY - box.top) / box.height;
		view.scrollLeft = x * view.scrollWidth - view.clientWidth / 2;
		view.scrollTop = y * view.scrollHeight - view.clientHeight / 2;
	};

	return (
		<div ref={stage} className={fullSize ? "stage full-size" : "stage"}>
			<button
				type="button"
				className="zoom"
				aria-label="Full size"
				aria-pressed={fullSize}
				style={{ "--ratio": width / height } as CSSProperties}
				onClick={toggle}
			>
				<img
					src={`/images/${file}`}
					alt={`${width} by ${height}`}
					width={width}
					height={height}
				/>
			</button>
		</div>
	);
}
