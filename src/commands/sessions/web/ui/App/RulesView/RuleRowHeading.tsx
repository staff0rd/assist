import Typography from "@mui/material/Typography";
import type { PendingRuleChange, RuleEntry } from "../../../../../rules/types";
import { Highlighted } from "./Highlighted";
import { PendingPill } from "./PendingPill";
import { RuleCode } from "./RuleCode";
import { ruleChangeLabel } from "./ruleChangeLabel";

type Props = {
	rule: RuleEntry;
	pending: PendingRuleChange | undefined;
	pattern: RegExp | undefined;
	open: boolean;
};

export function RuleRowHeading({
	rule: { code, title, text },
	pending,
	pattern,
	open,
}: Props) {
	const heading = title ?? (open ? undefined : text);
	if (!code && !heading && !pending) return null;
	return (
		<Typography
			variant="body2"
			component="h3"
			noWrap={!title && !open}
			sx={{ fontWeight: title ? 500 : 400 }}
		>
			{code && <RuleCode code={code} pattern={pattern} />}
			{heading && <Highlighted text={heading} pattern={pattern} />}
			{pending && <PendingPill label={ruleChangeLabel(pending.change)} />}
		</Typography>
	);
}
