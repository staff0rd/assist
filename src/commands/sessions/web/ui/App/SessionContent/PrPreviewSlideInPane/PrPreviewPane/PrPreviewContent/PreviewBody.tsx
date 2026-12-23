import Box from "@mui/material/Box";
import { DragOverlay } from "../../../../DragOverlay";
import { MarkdownSections } from "./PreviewBody/MarkdownSections";
import { previewBodySx } from "./PreviewBody/previewBodySx";
import type { PreviewBodyProps } from "./PreviewBody/PreviewBodyProps";

export function PreviewBody({
	content,
	diff,
	control,
	trailing,
	ranges,
	wrapperRef,
	contentRef,
	dragRects,
	dragColor,
	onMouseDown,
	footer,
}: PreviewBodyProps) {
	return (
		<Box ref={wrapperRef} onMouseDown={onMouseDown} sx={previewBodySx}>
			<MarkdownSections
				content={content}
				diff={diff}
				control={control}
				trailing={trailing}
				ranges={ranges}
				contentRef={contentRef}
			/>
			{footer && <Box sx={{ userSelect: "text" }}>{footer}</Box>}
			<DragOverlay rects={dragRects} color={dragColor} />
		</Box>
	);
}
