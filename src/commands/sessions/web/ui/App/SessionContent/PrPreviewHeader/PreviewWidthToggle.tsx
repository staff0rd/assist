import { DiffModeToggle } from "../../DiffModeToggle";
import { useSplitPanelContext } from "../../SplitPanel/useSplitPanelContext";

export function PreviewWidthToggle() {
	const { mode, stacked, onToggleMode } = useSplitPanelContext();
	if (!onToggleMode) return null;
	return (
		<DiffModeToggle
			mode={mode}
			onToggleMode={onToggleMode}
			subject="preview"
			placement={stacked ? "above" : "beside"}
		/>
	);
}
