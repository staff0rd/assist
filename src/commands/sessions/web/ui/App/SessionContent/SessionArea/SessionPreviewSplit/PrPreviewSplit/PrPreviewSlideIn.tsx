import { SessionTextSizeTheme } from "../../../../SessionTextSizeTheme";
import type { PrPreviewSlideInProps } from "./PrPreviewSlideIn/PrPreviewSlideInProps";
import { TabbedPreviewPane } from "./PrPreviewSlideIn/TabbedPreviewPane";

export function PrPreviewSlideIn({
	rendered,
	placeholder,
	...pane
}: PrPreviewSlideInProps) {
	return (
		<SessionTextSizeTheme>
			{placeholder}
			{!placeholder && rendered && (
				<TabbedPreviewPane preview={rendered} {...pane} />
			)}
		</SessionTextSizeTheme>
	);
}
