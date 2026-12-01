import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { PendingRuleChange, RuleEntry } from "../../../../../rules/types";
import { Highlighted } from "./Highlighted";
import { PendingPill } from "./PendingPill";
import { ruleChangeLabel } from "./ruleChangeLabel";

export function RuleRowText({
	rule,
	pending,
	pattern,
}: {
	rule: RuleEntry;
	pending: PendingRuleChange | undefined;
	pattern: RegExp | undefined;
}) {
	return (
		<Box sx={{ minWidth: 0 }}>
			{(rule.title || pending) && (
				<Typography variant="body2" sx={{ fontWeight: 500 }}>
					{rule.title && <Highlighted text={rule.title} pattern={pattern} />}
					{pending && <PendingPill label={ruleChangeLabel(pending.change)} />}
				</Typography>
			)}
			<Typography
				variant="body2"
				color={rule.title ? "text.secondary" : "text.primary"}
				sx={{ mt: 0.25, maxWidth: "72ch", textWrap: "pretty" }}
			>
				<Highlighted text={rule.text} pattern={pattern} />
			</Typography>
		</Box>
	);
}
