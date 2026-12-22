import Button from "@mui/material/Button";
import type { RuleFolds } from "./useRuleFolds";

export function FoldAllButton({
	folds: { anyOpen, toggleAll },
}: {
	folds: RuleFolds;
}) {
	return (
		<Button size="small" onClick={toggleAll} sx={{ flexShrink: 0 }}>
			{anyOpen ? "Collapse all" : "Expand all"}
		</Button>
	);
}
