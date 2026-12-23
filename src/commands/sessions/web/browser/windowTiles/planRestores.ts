import type { Placement, TrackedWindow } from "./types";

export const planRestores = (tracked: TrackedWindow[]): Placement["restores"] =>
	tracked
		.filter(({ agent, movedByUser }) => !agent && !movedByUser)
		.map(({ hwnd, earlier }) => ({ hwnd, ...earlier }));
