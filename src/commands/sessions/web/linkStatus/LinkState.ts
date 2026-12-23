export type LinkRef = { owner: string; repo: string; number: number };

export type LinkState =
	| "issue-open"
	| "issue-completed"
	| "issue-not-planned"
	| "pr-open"
	| "pr-draft"
	| "pr-merged"
	| "pr-closed";

export type LinkStates = Record<string, LinkState>;

export type BoardColor =
	| "GRAY"
	| "BLUE"
	| "GREEN"
	| "YELLOW"
	| "ORANGE"
	| "RED"
	| "PINK"
	| "PURPLE";

export type BoardStatus = { name: string; color: BoardColor; project: string };

export type BoardStatuses = Record<string, BoardStatus>;

export type LinkResult = { state: LinkState; board?: BoardStatus };
