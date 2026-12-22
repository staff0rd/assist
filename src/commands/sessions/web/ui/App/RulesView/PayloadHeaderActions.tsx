import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useCopyFeedback } from "../useCopyFeedback";
import {
	SuggestShorteningButton,
	type SuggestShortening,
} from "./SuggestShorteningButton";

type Props = { markdown: string; shortening: SuggestShortening | undefined };

export function PayloadHeaderActions({ markdown, shortening }: Props) {
	const { copied, copy } = useCopyFeedback(markdown);
	return (
		<Box
			sx={{
				display: "flex",
				flexWrap: "wrap",
				alignItems: "center",
				gap: 1,
			}}
		>
			<Button variant="outlined" size="small" onClick={copy}>
				{copied ? "Copied" : "Copy"}
			</Button>
			{shortening && <SuggestShorteningButton {...shortening} />}
		</Box>
	);
}
