import Box from "@mui/material/Box";
import type { Theme } from "@mui/material/styles";
import type { SdkShellChunk } from "../../../../../../shared/SdkShellRow";
import { useStickToBottom } from "../useStickToBottom";

const outputSx = {
	flex: 1,
	minHeight: 0,
	m: 0,
	px: 1.5,
	py: 1.25,
	overflow: "auto",
	overscrollBehavior: "contain",
	color: (t: Theme) => t.tokens.terminal.foreground,
	fontFamily: (t: Theme) => t.tokens.font.terminal,
	fontSize: (t: Theme) => t.tokens.type.terminalFontSize,
	lineHeight: 1.45,
	whiteSpace: "pre-wrap",
	overflowWrap: "anywhere",
	"&:focus-visible": {
		outline: 2,
		outlineColor: "primary.main",
		outlineOffset: -2,
	},
} as const;

export function InstallOutput({ lines }: { lines: SdkShellChunk[] }) {
	const stick = useStickToBottom<HTMLPreElement>(lines);
	return (
		<Box
			{...stick}
			component="pre"
			tabIndex={0}
			aria-label="Install output"
			sx={outputSx}
		>
			{lines.map((line, i) => (
				<span key={i}>
					{i ? "\n" : ""}
					{line.text}
				</span>
			))}
		</Box>
	);
}
