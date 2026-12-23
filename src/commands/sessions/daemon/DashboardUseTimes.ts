import type { SessionClient } from "./broadcast";

/** A dashboard connected here, or the name of the linked node whose dashboard it is. */
export type DashboardOwner = SessionClient | string;

export class DashboardUseTimes extends Map<DashboardOwner, number> {
	latest = (): DashboardOwner | undefined => latestOf([...this]);

	latestLocal = (): SessionClient | undefined => latestOf(this.locals());

	localCount = (): number => this.locals().length;

	private locals = () =>
		[...this].filter(
			(entry): entry is [SessionClient, number] => typeof entry[0] !== "string",
		);
}

function latestOf<T>(entries: [T, number][]): T | undefined {
	return entries.reduce<[T, number] | undefined>(
		(last, entry) => (!last || entry[1] >= last[1] ? entry : last),
		undefined,
	)?.[0];
}
