export type CloneBaseRepo = {
	cwd: string;
	origin?: string;
	/** Linked machine the clone is on; absent for the serving machine. */
	node?: string;
};
