import type { PrPreview } from "../../../../../../../../shared/SessionInfoBase";
import type { PrPreviewSplitProps } from "../PrPreviewSplitProps";

export type PrPreviewSlideInProps = Omit<
	PrPreviewSplitProps,
	"preview" | "children"
> & {
	rendered: PrPreview | null;
	open: boolean;
	onExited: () => void;
};
