import type { CheckResult } from "../../../../../../shared/askCheckInputSchema";

export type CheckActionsProps = {
	onResult: (result: CheckResult, note: string) => void;
	onDismiss: (note: string) => void;
};
