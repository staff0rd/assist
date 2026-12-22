import type { PendingRuleChange } from "../../../../../rules/types";
import { ExpandButton } from "../../ExpandButton";
import type { RuleRowProps } from "./RuleRowProps";
import { RuleCommentLayer } from "./RuleCommentLayer";
import { RuleRowText } from "./RuleRowText";

type Props = RuleRowProps & {
	label: string;
	pending: PendingRuleChange | undefined;
};

export function RuleRowBody(props: Props) {
	const { rule, scope, actions, open, onToggle, label } = props;
	return (
		<>
			<ExpandButton
				open={open}
				label={`${open ? "Collapse" : "Expand"} ${label}`}
				onToggle={onToggle}
			/>
			<RuleCommentLayer rule={rule} scope={scope} comments={actions.comments}>
				<RuleRowText
					rule={rule}
					pending={props.pending}
					pattern={props.pattern}
					open={open}
				/>
			</RuleCommentLayer>
		</>
	);
}
