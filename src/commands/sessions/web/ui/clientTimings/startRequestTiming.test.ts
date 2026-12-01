import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "../apiFetch";
import { setClientTimingEnabled } from "./isClientTimingEnabled";
import { queueClientTimingReport } from "./queueClientTimingReport";

vi.mock("./queueClientTimingReport", () => ({
	queueClientTimingReport: vi.fn(),
}));
vi.mock("../clientFailures/recordClientFailure", () => ({
	recordClientFailure: vi.fn(),
}));

const reportMock = vi.mocked(queueClientTimingReport);

beforeEach(() => {
	vi.stubGlobal("location", new URL("http://localhost:3100/"));
});

afterEach(() => {
	setClientTimingEnabled(false);
	vi.clearAllMocks();
	vi.unstubAllGlobals();
});

function requestedUrl(fetchMock: ReturnType<typeof vi.fn>): URL {
	return new URL(fetchMock.mock.calls[0][0] as string, "http://local");
}

describe("apiFetch request timing", () => {
	it("sends nothing extra while timing is off", async () => {
		const fetchMock = vi.fn(async (_url: string) => new Response("{}"));
		vi.stubGlobal("fetch", fetchMock);
		await apiFetch("/api/items?cwd=x");
		expect(fetchMock.mock.calls[0][0]).toBe("/api/items?cwd=x");
		expect(reportMock).not.toHaveBeenCalled();
	});

	it("tags the request with an id and reports headers and body times", async () => {
		setClientTimingEnabled(true);
		const fetchMock = vi.fn(async (_url: string) => new Response("[]"));
		vi.stubGlobal("fetch", fetchMock);
		const res = await apiFetch("/api/items?cwd=x");
		expect(await res.json()).toEqual([]);
		const rid = requestedUrl(fetchMock).searchParams.get("rid");
		expect(rid).toMatch(/^\w{8}$/);
		await vi.waitFor(() => expect(reportMock).toHaveBeenCalled());
		expect(reportMock).toHaveBeenCalledWith(
			expect.objectContaining({
				kind: "request",
				rid,
				method: "GET",
				path: "/api/items?cwd=x",
				status: 200,
				headersMs: expect.any(Number),
				doneMs: expect.any(Number),
				outcome: "ok",
			}),
		);
	});

	it("reports a network failure with its message", async () => {
		setClientTimingEnabled(true);
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => {
				throw new TypeError("Load failed");
			}),
		);
		await expect(apiFetch("/api/backlog/summary")).rejects.toThrow();
		expect(reportMock).toHaveBeenCalledWith(
			expect.objectContaining({
				path: "/api/backlog/summary",
				outcome: "network-error",
				error: "Load failed",
			}),
		);
	});
});
