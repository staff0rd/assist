import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clientTimings } from "./clientTimings";

async function post(body: string) {
	const req = Readable.from([Buffer.from(body)]) as unknown as IncomingMessage;
	let status = 0;
	const res = {
		writeHead: (code: number) => {
			status = code;
		},
		end: () => {},
	} as unknown as ServerResponse;
	await clientTimings(req, res);
	return status;
}

afterEach(() => vi.restoreAllMocks());

describe("clientTimings", () => {
	it("prints request and screen timings as client timing lines", async () => {
		const log = vi.spyOn(console, "log").mockImplementation(() => {});
		const status = await post(
			JSON.stringify({
				timings: [
					{
						kind: "request",
						rid: "abc12345",
						at: "2026-12-02T01:02:03.000Z",
						method: "GET",
						path: "/api/backlog/summary",
						status: 200,
						headersMs: 812,
						doneMs: 1204,
						outcome: "ok",
					},
					{
						kind: "screen",
						screen: "backlog-item",
						key: "42",
						at: "2026-12-02T01:02:04.000Z",
						doneMs: 950,
					},
				],
			}),
		);
		expect(status).toBe(200);
		expect(log.mock.calls.map(([line]) => line)).toEqual([
			"client timing: rid=abc12345 GET /api/backlog/summary start=2026-12-02T01:02:03.000Z headers=812ms done=1204ms ok HTTP 200",
			"client timing: screen backlog-item [42] shown 950ms after mount, mounted at 2026-12-02T01:02:04.000Z",
		]);
	});

	it("rejects a malformed body", async () => {
		expect(await post(JSON.stringify({ timings: [{ kind: "x" }] }))).toBe(400);
	});
});
