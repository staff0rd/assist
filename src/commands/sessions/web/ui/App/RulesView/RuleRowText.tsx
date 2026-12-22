import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { PendingRuleChange, RuleEntry } from "../../../../../rules/types";
import { Highlighted } from "./Highlighted";
import { RuleRepos } from "./RuleRepos";
import { RuleRowHeading } from "./RuleRowHeading";

const textSx = {
	mt: 0.25,
	maxWidth: "72ch",
	textWrap: "pretty",
	whiteSpace: "pre-line",
	overflowWrap: "anywhere",
} as const;

type Props = {
	rule: RuleEntry;
	pending: PendingRuleChange | undefined;
	pattern: RegExp | undefined;
	open: boolean;
};

export function RuleRowText(props: Props) {
	const { rule, pattern, open } = props;
	return (
		<Box sx={{ minWidth: 0 }}>
			<RuleRowHeading {...props} />
			{open && (
				<Typography
					variant="body2"
					color={rule.title ? "text.secondary" : "text.primary"}
					sx={textSx}
				>
					<Highlighted text={rule.text} pattern={pattern} />
				</Typography>
			)}
			{open && rule.repos && <RuleRepos repos={rule.repos} />}
		</Box>
	);
}
