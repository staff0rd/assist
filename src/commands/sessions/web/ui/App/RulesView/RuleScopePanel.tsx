import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { RuleScope } from "../../../../../rules/types";
import { emptyMessage } from "./emptyMessage";
import type { RuleActions } from "./RuleActions";
import { RuleRow } from "./RuleRow";
import { RuleScopeTop } from "./RuleScopeTop";

export function RuleScopePanel({
	scope,
	pattern,
	actions,
}: {
	scope: RuleScope;
	pattern: RegExp | undefined;
	actions: RuleActions;
}) {
	return (
		<Paper
			variant="outlined"
			component="section"
			aria-live="polite"
			sx={{ minWidth: 0 }}
		>
			<RuleScopeTop scope={scope} comments={actions.comments} />
			{scope.rules.length === 0 ? (
				<Typography
					color={scope.error ? "error" : "text.secondary"}
					align="center"
					sx={{ px: 2, py: 4 }}
				>
					{emptyMessage(scope)}
				</Typography>
			) : (
				<Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
					{scope.rules.map((rule, index) => (
						<RuleRow
							key={`${scope.id}:${rule.code ?? ""}:${index}`}
							rule={rule}
							scope={scope}
							pattern={pattern}
							actions={actions}
						/>
					))}
				</Box>
			)}
		</Paper>
	);
}
