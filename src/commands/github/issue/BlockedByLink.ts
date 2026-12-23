import type { FixStructureTarget } from "./fixStructure/resolveFixStructureTarget";

export type BlockedByLink = FixStructureTarget & {
	id: string;
	title: string;
	label: string;
};
