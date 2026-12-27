import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { BrowserAnswer } from "../../../../shared/browserRequestSchema";
import { browserChoiceLook } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/browserChoiceLook";
import type { BrowserRequestChoice } from "../../App/SessionContent/PrPreviewSlideInPane/BrowserRequestPane/browserRequestChoices";

const buttonSx = {
	borderRadius: "12px",
	flex: 1,
	// why: MUI's own minWidth lets a long label spill out of an equal share
	minWidth: "max-content",
	whiteSpace: "nowrap",
};

export function PhoneBrowserRequestActions({
	choices,
	disabled,
	onAnswer,
}: {
	choices: BrowserRequestChoice[];
	disabled: boolean;
	onAnswer: (answer: BrowserAnswer) => void;
}) {
	return (
		<Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
			{choices.map(({ answer, label }) => (
				<Button
					key={answer}
					{...browserChoiceLook(answer)}
					disableElevation
					sx={buttonSx}
					disabled={disabled}
					onClick={() => onAnswer(answer)}
				>
					{label}
				</Button>
			))}
		</Box>
	);
}
