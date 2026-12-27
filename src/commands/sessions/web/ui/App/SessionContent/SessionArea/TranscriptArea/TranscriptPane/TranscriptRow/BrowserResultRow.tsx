import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useId, useState } from "react";
import type { BrowserResult } from "../../../../../../../../shared/BrowserResult";
import { browserResultSx } from "./BrowserResultRow/browserResultSx";
import { DisclosureChevron } from "./DisclosureChevron";

export function BrowserResultRow({
	result: { command, exitCode, output },
	standalone,
}: {
	result: BrowserResult;
	standalone?: boolean;
}) {
	const [open, setOpen] = useState(false);
	const outputId = useId();
	const worked = exitCode === 0;
	const status = worked ? "Worked" : "Failed";
	return (
		<Box sx={standalone ? browserResultSx.standalone : undefined}>
			<ButtonBase
				data-preview-skip
				aria-label={`${command} ${status}`}
				aria-expanded={open}
				aria-controls={open ? outputId : undefined}
				onClick={() => setOpen(!open)}
				sx={browserResultSx.line}
			>
				<DisclosureChevron open={open} />
				<Box component="span" sx={browserResultSx.command}>
					{command}
				</Box>
				<Box
					component="span"
					sx={worked ? browserResultSx.worked : browserResultSx.failed}
				>
					{status}
				</Box>
			</ButtonBase>
			{open && (
				<Box
					component="pre"
					id={outputId}
					tabIndex={0}
					sx={browserResultSx.output}
				>
					{output || "No output"}
				</Box>
			)}
		</Box>
	);
}
