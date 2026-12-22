import Box from "@mui/material/Box";
import type { SdkShellChunk } from "../../../../../../shared/SdkShellRow";
import { useStickToBottom } from "../useStickToBottom";
import { shellSx } from "./shellSx";

export function WorkflowOutput({
	lines,
	label = "Workflow output",
	maxHeight,
}: {
	lines: SdkShellChunk[];
	label?: string;
	maxHeight?: string;
}) {
	const stick = useStickToBottom<HTMLPreElement>(lines);
	if (!lines.length) return null;
	return (
		<Box
			{...stick}
			component="pre"
			aria-label={label}
			sx={[shellSx.output, { ml: 1 }, maxHeight ? { maxHeight } : {}]}
		>
			{lines.map((line, i) => (
				<Box
					key={i}
					component="span"
					sx={line.stream === "stderr" ? shellSx.stderr : undefined}
				>
					{i ? "\n" : ""}
					{line.text}
				</Box>
			))}
		</Box>
	);
}
