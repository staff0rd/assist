import { failEditIssueChange } from "./failEditIssueChange";

export function attemptEditIssueChange<T>(change: string, run: () => T): T {
	try {
		return run();
	} catch (error) {
		failEditIssueChange(change, error);
	}
}
