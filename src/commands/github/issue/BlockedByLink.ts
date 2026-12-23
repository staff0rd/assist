import type { FixStructureTarget } from "./fixStructure/resolveFixStructureTarget";

export type BlockedByLink = FixStructureTarget & {
	id: string;
	title: string;
	label: string;
};

export type BlockedByChange = BlockedByLink & { action: "add" | "remove" };
