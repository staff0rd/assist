import type { HarnessKind } from "../../../../shared/harnesses";
import {
	type AssistSessionMeta,
	createAssistSession,
} from "../createAssistSession";
import { createSession } from "../createSession";
import { seedBacklogRunActivity } from "../seedBacklogRunActivity";
import type { SpawnContext } from "../types";
import { allocateAndBind, type TreeSpawnContext } from "./allocateAndBind";
export type { TreeSpawnContext };

export type CreateSpawnRequest = {
	prompt?: string;
	cwd?: string;
	design?: boolean;
	auto?: boolean;
	harness?: HarnessKind;
	model?: string;
	inPlace?: boolean;
	branch?: string;
};

export function spawnInTree(
	ctx: TreeSpawnContext,
	request: CreateSpawnRequest,
	context?: SpawnContext,
): string {
	const { cwd, inPlace, branch, ...session } = request;
	return allocateAndBind(
		ctx,
		cwd,
		(sid, resolvedCwd, holdUntilSeeded) =>
			createSession(sid, {
				...session,
				cwd: resolvedCwd,
				holdPty: holdUntilSeeded,
			}),
		{ inPlace, branch },
		context,
	);
}

export function spawnAssistInTree(
	ctx: TreeSpawnContext,
	assistArgs: string[],
	cwd: string | undefined,
	meta: AssistSessionMeta | undefined,
	context?: SpawnContext,
): string {
	const id = allocateAndBind(
		ctx,
		cwd,
		(sid, resolvedCwd, holdUntilSeeded) =>
			createAssistSession(sid, assistArgs, resolvedCwd, meta, holdUntilSeeded),
		{ inPlace: meta?.inPlace, startPoint: meta?.startPoint },
		context,
	);
	void seedBacklogRunActivity(ctx.sessions, ctx.sessions.get(id), ctx.notify);
	return id;
}
