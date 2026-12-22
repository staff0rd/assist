import Box from "@mui/material/Box";
import type { PendingRuleChange, RuleEntry } from "../../../../../rules/types";
import { RuleMarkdown } from "./RuleMarkdown";
import { RuleRepos } from "./RuleRepos";
import { RuleRowHeading } from "./RuleRowHeading";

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
				<RuleMarkdown
					text={rule.text}
					pattern={pattern}
					color={rule.title ? "text.secondary" : "text.primary"}
				/>
			)}
			{open && rule.repos && <RuleRepos repos={rule.repos} />}
		</Box>
	);
}
