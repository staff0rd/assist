import type { BacklogStatus } from "./types";

export const completedStatuses: readonly BacklogStatus[] = ["done", "wontdo"];
export const openStatuses: readonly BacklogStatus[] = ["todo", "in-progress"];
