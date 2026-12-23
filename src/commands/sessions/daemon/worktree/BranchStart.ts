/** Where a session asked to start on a branch will start. */
export type BranchStart =
	| { kind: "held"; path: string }
	| { kind: "new" }
	/** The repo's default branch, which starts as if no branch was named. */
	| { kind: "default"; ref: string };
