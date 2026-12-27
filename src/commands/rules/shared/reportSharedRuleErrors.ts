import { failRule } from "../failRule";

export async function reportSharedRuleErrors(
	action: () => Promise<void>,
): Promise<void> {
	try {
		await action();
	} catch (error) {
		failRule(error instanceof Error ? error.message : String(error));
	}
}
