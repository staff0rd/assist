import SmartToyIcon from "@mui/icons-material/SmartToyOutlined";
import Button from "@mui/material/Button";
import { useState } from "react";
import { harnessLabel } from "../../../../../../../../../../../shared/harnessAdapters/harnessLabel";
import { HarnessMenu } from "../../../../../../AppShell/AppOverlays/NewSessionLayer/NewSessionDialog/NewSessionFields/NewSessionSelectors/HarnessMenu";
import type { NewSessionHarness } from "../../../usePrPane/useNewSessionSettings/useNewSessionHarness";

const buttonSx = { textTransform: "none" } as const;

/** Nothing when the node has one harness to run the session on. */
export function NewSessionHarnessPicker({
	harness: { harnesses, selected, pick },
}: {
	harness: NewSessionHarness;
}) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	if (harnesses.length < 2) return null;
	return (
		<>
			<Button
				size="small"
				color="inherit"
				startIcon={<SmartToyIcon fontSize="small" />}
				aria-label={`Harness: ${harnessLabel(selected)}`}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				onClick={(e) => setAnchor(e.currentTarget)}
				sx={buttonSx}
			>
				{harnessLabel(selected)}
			</Button>
			<HarnessMenu
				anchor={anchor}
				harness={selected}
				harnesses={harnesses}
				model={undefined}
				onPick={pick}
				onClose={() => setAnchor(null)}
			/>
		</>
	);
}
