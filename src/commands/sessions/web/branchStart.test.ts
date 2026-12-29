import type { IncomingMessage, ServerResponse } from "node:http";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("../daemon/requestBranchStart", () => ({
	requestBranchStart: vi.fn(),
}));

import { requestBranchStart } from "../daemon/requestBranchStart";
import { branchStart } from "./branchStart";
import { isLocalOnlyPath } from "./isLocalOnlyPath";

const resolve = vi.mocked(requestBranchStart);

beforeEach(() => void resolve.mockReset());

async function get(query: string) {
	const res = { writeHead: vi.fn(), end: vi.fn() };
	await branchStart(
		{ url: `/api/branch-start?${query}` } as IncomingMessage,
		res as unknown as ServerResponse,
	);
	return {
		status: res.writeHead.mock.calls[0]?.[0],
		body: JSON.parse(res.end.mock.calls[0]?.[0]),
	};
}

const query = "node=win&cwd=C%3A%5Cgit%5Ct&branch=feat%2Fx";

it("asks the local daemon about the named node, without returning the worktree's path", async () => {
	resolve.mockResolvedValue({ kind: "held", path: "C:/git/t-3", node: "win" });
	expect(await get(query)).toEqual({
		status: 200,
		body: { branch: { name: "feat/x", start: "held", node: "win" } },
	});
	expect(resolve).toHaveBeenCalledWith(String.raw`C:\git\t`, "feat/x", "win");
	expect(isLocalOnlyPath("/api/branch-start")).toBe(true);
});

it("answers with the reason when the branch can't start there", async () => {
	resolve.mockRejectedValue(new Error("Unknown branch"));
	expect(await get(query)).toEqual({
		status: 200,
		body: { refused: "Unknown branch" },
	});
});

it("needs a node, repo and branch", async () => {
	expect((await get("node=win&branch=x")).status).toBe(400);
	expect(resolve).not.toHaveBeenCalled();
});
