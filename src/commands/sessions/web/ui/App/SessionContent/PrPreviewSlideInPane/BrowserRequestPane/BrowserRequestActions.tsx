import { Box, Button, Stack } from "@mui/material";
import type { BrowserAnswer } from "../../../../../../shared/browserRequestSchema";
import { usePreviewPrimaryAction } from "../../../usePreviewPrimaryAction";
import { browserChoiceLook } from "./browserChoiceLook";
import type { BrowserRequestChoice } from "./browserRequestChoices";

export function BrowserRequestActions({
	choices,
	onShow,
	onAnswer,
}: {
	choices: BrowserRequestChoice[];
	onShow?: (() => void) | undefined;
	onAnswer: (answer: BrowserAnswer) => void;
}) {
	const primary = usePreviewPrimaryAction();
	return (
		<Stack
			direction="row"
			useFlexGap
			spacing={1}
			sx={{ px: 2, py: 1.5, flexWrap: "wrap" }}
		>
			{onShow && <Button onClick={onShow}>Show in Firefox</Button>}
			<Box sx={{ flex: 1 }} />
			{choices.map(({ answer, label }) => {
				const look = browserChoiceLook(answer);
				return (
					<Button
						key={answer}
						{...look}
						onClick={() => onAnswer(answer)}
						{...(look.variant === "contained" && primary)}
					>
						{label}
					</Button>
				);
			})}
		</Stack>
	);
}
