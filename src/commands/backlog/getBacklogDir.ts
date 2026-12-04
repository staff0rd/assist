import { getProjectRoot } from "../../shared/loadConfig";
import { findBacklogUp } from "./findBacklogUp";

let _backlogDir: string | undefined;

export function setBacklogDir(dir: string | undefined): void {
	_backlogDir = dir;
}

export function getBacklogDir(): string {
	return _backlogDir ?? defaultBacklogDir();
}

/** The backlog dir for this process, ignoring any per-request {@link setBacklogDir}. */
export function defaultBacklogDir(): string {
	return findBacklogUp(process.cwd()) ?? getProjectRoot();
}
