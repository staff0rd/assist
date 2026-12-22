import Box from "@mui/material/Box";
import type { SdkShellChunk } from "../../../../../../shared/SdkShellRow";
import { useStickToBottom } from "../useStickToBottom";
import { shellSx } from "./shellSx";

export function WorkflowOutput({ lines }: { lines: SdkShellChunk[] }) {
	const stick = useStickToBottom<HTMLPreElement>(lines);
	if (!lines.length) return null;
	return (
		<Box
			{...stick}
			component="pre"
			aria-label="Workflow output"
			sx={[shellSx.output, { ml: 1 }]}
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
