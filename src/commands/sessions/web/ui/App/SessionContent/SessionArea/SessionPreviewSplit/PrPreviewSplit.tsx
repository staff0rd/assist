import { SplitPanel } from "../../../SplitPanel";
import type { SplitPanelSource } from "../../../SplitPanel/SplitPanelSource";
import { useActivePanel } from "../../../SplitPanel/useActivePanel";
import type { PrPreviewSplitProps } from "./PrPreviewSplit/PrPreviewSplitProps";
import { usePreviewPanel } from "./PrPreviewSplit/usePreviewPanel";

/** Previews take the shared panel over `fallback` (Rules), which returns when they close. */
export function PrPreviewSplit({
	children,
	fallback,
	...props
}: PrPreviewSplitProps & { fallback?: SplitPanelSource }) {
	const preview = usePreviewPanel(props);
	const panel = useActivePanel(fallback ? [preview, fallback] : [preview]);
	return <SplitPanel {...panel}>{children}</SplitPanel>;
}
