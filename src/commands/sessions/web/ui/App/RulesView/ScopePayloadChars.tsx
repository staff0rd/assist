import Typography from "@mui/material/Typography";
import type { RuleScope } from "../../../../../rules/types";
import { formatChars } from "./formatChars";

export function ScopePayloadChars({
	scope,
	chars,
}: {
	scope: RuleScope;
	chars: number | undefined;
}) {
	const inPayload = scope.kind !== "claude-md";
	if (inPayload && chars === undefined) return null;
	return (
		<Typography
			component="span"
			variant="caption"
			color={inPayload ? "warning.main" : "text.disabled"}
			data-testid="scope-payload-chars"
			title={
				inPayload
					? `${chars?.toLocaleString()} chars of session instructions`
					: "CLAUDE.md rules are not in the session instructions payload"
			}
			sx={{
				fontVariantNumeric: "tabular-nums",
				whiteSpace: "nowrap",
				fontFamily: inPayload ? "fontFamilyMono" : undefined,
			}}
		>
			{inPayload ? formatChars(chars ?? 0) : "not in payload"}
		</Typography>
	);
}
