import type { IncomingMessage, ServerResponse } from "node:http";
import { loadConfigFrom } from "../../../shared/loadConfigFrom";
import { respondJson } from "../../../shared/web";

function pinOf(cwd: string): string | undefined {
	try {
		return loadConfigFrom(cwd).sessions?.node || undefined;
	} catch {
		return undefined;
	}
}

export function sessionPins(req: IncomingMessage, res: ServerResponse): void {
	const url = new URL(req.url ?? "/", "http://localhost");
	const pins: Record<string, string> = {};
	for (const cwd of new Set(url.searchParams.getAll("cwd"))) {
		const node = pinOf(cwd);
		if (node) pins[cwd] = node;
	}
	respondJson(res, 200, { pins });
}
