import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recordClientFailure } from "../../clientFailures/recordClientFailure";
import { fetchNodeUpdate } from "./fetchNodeUpdate";

vi.mock("../../clientFailures/recordClientFailure", () => ({
	recordClientFailure: vi.fn(),
}));

const recordMock = vi.mocked(recordClientFailure);

let statuses: Record<string, number>;

async function poll(name: string, status: number) {
	statuses[name] = status;
	return fetchNodeUpdate(name, false);
}

const recordedNodes = () => recordMock.mock.calls.map(([f]) => f.node);

beforeEach(async () => {
	statuses = {};
	vi.stubGlobal("location", new URL("http://localhost:3100/"));
	vi.stubGlobal(
		"fetch",
		vi.fn(async (url: string) => {
			const node = new URL(url, "http://local").searchParams.get("node") ?? "";
			return Response.json(
				statuses[node] === 200 ? {} : { error: `${node} unreachable` },
				{ status: statuses[node] },
			);
		}),
	);
	// why: the gates are module state, so end any outage an earlier test left open
	for (const name of ["mac", "win"]) await poll(name, 200);
});

afterEach(() => {
	vi.clearAllMocks();
	vi.unstubAllGlobals();
});

describe("fetchNodeUpdate", () => {
	it("records nothing for a lone 502 but still reports the node as failing", async () => {
		const entry = await poll("mac", 502);
		expect(entry.error).toBe("mac unreachable");
		await poll("mac", 200);
		expect(recordMock).not.toHaveBeenCalled();
	});

	it("records a persisting 502 once and keeps reporting the node as failing", async () => {
		for (let i = 0; i < 5; i++) {
			const entry = await poll("mac", 502);
			expect(entry.error).toBe("mac unreachable");
		}
		expect(recordedNodes()).toEqual(["mac"]);
	});

	it("records a new outage after the node recovers", async () => {
		for (const status of [502, 502, 502, 200, 504]) await poll("mac", status);
		expect(recordMock).toHaveBeenCalledTimes(1);
		await poll("mac", 504);
		await poll("mac", 504);
		expect(recordMock).toHaveBeenCalledTimes(2);
	});

	it("tracks each node's outage separately", async () => {
		await poll("mac", 502);
		await poll("win", 502);
		expect(recordMock).not.toHaveBeenCalled();
		await poll("win", 200);
		await poll("mac", 502);
		expect(recordedNodes()).toEqual(["mac"]);
		await poll("win", 502);
		await poll("mac", 502);
		expect(recordedNodes()).toEqual(["mac"]);
		await poll("win", 502);
		expect(recordedNodes()).toEqual(["mac", "win"]);
	});
});
