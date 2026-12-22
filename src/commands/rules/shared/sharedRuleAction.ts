import { failRule } from "../failRule";

export function sharedRuleAction<Args extends unknown[]>(
	load: () => Promise<(...args: Args) => Promise<void>>,
): (...args: Args) => Promise<void> {
	return async (...args) => {
		const action = await load();
		try {
			await action(...args);
		} catch (error) {
			failRule(error instanceof Error ? error.message : String(error));
		}
	};
}
