import Box from "@mui/material/Box";
import { pendingChangeFor } from "./pendingChangeFor";
import { RuleRowActions } from "./RuleRowActions";
import { RuleRowBody } from "./RuleRowBody";
import { RuleRowForm } from "./RuleRowForm";
import type { RuleRowProps } from "./RuleRowProps";
import { ruleRowSx } from "./ruleRowSx";
import { useRuleRowMode } from "./useRuleRowMode";

const ACTIONS = "rule-actions";

export function RuleRow(props: RuleRowProps) {
	const { rule, scope, actions } = props;
	const { mode, setMode, close, propose } = useRuleRowMode(actions.onPropose);
	const pending = pendingChangeFor(actions.changes, scope.id, rule);
	const label = rule.title ?? rule.code ?? rule.text;

	return (
		<Box component="li" sx={ruleRowSx(ACTIONS, !!mode)}>
			<RuleRowBody {...props} label={label} pending={pending} />
			{scope.kind !== "shared" && (
				<RuleRowActions
					className={ACTIONS}
					label={label}
					pending={!!pending}
					onOpen={setMode}
				/>
			)}
			<RuleRowForm
				mode={mode}
				label={label}
				rule={rule}
				scope={scope}
				scopes={actions.scopes}
				onPropose={propose}
				onClose={close}
			/>
		</Box>
	);
}
