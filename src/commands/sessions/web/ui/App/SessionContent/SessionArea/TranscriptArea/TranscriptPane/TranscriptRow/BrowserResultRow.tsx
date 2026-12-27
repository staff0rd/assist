import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useId } from "react";
import type { BrowserResult } from "../../../../../../../../shared/BrowserResult";
import { browserResultSx } from "./BrowserResultRow/browserResultSx";
import { DisclosureChevron } from "./DisclosureChevron";
import { HighlightedText } from "./TextRow/HighlightedText";
import { useSearchDisclosure } from "./useSearchDisclosure";

export function BrowserResultRow({
	result: { command, exitCode, output },
	term,
	standalone,
}: {
	result: BrowserResult;
	term: string;
	standalone?: boolean;
}) {
	const { open, toggle } = useSearchDisclosure(output, term);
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
				onClick={toggle}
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
					{output ? <HighlightedText text={output} term={term} /> : "No output"}
				</Box>
			)}
		</Box>
	);
}
