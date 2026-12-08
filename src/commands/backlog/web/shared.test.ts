import type { IncomingMessage, ServerResponse } from "node:http";
import {
	beforeEach,
	describe,
	expect,
	it,
	type MockInstance,
	vi,
} from "vitest";
import { makeBacklogItemSummary } from "../../../test/mothers/makeBacklogItemSummary";
import type { BacklogItemSummary } from "../types";

vi.mock("../shared", () => ({
	getReady: vi.fn(),
}));

vi.mock("../loadBacklogSummaries", () => ({
	loadBacklogSummaries: vi.fn(),
	searchBacklogSummaries: vi.fn(),
}));

vi.mock("../getBacklogDir", () => ({
	defaultBacklogDir: () => "/server/repo",
}));

import {
	loadBacklogSummaries,
	searchBacklogSummaries,
} from "../loadBacklogSummaries";
import { listItems } from "./shared";

const mockLoadBacklog = loadBacklogSummaries as unknown as MockInstance;
const mockSearchBacklog = searchBacklogSummaries as unknown as MockInstance;

function makeReqRes(url: string): {
	req: IncomingMessage;
	res: ServerResponse;
	getJson: () => BacklogItemSummary[];
} {
	const req = { url } as IncomingMessage;
	let body = "";
	const res = {
		writeHead: vi.fn(),
		end: vi.fn((chunk?: string) => {
			if (chunk) body = chunk;
		}),
	} as unknown as ServerResponse;
	return { req, res, getJson: () => JSON.parse(body) as BacklogItemSummary[] };
}

describe("listItems", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe("when listing without a query", () => {
		it("returns items in descending-id order", async () => {
			mockLoadBacklog.mockResolvedValue([
				makeBacklogItemSummary({ id: 1 }),
				makeBacklogItemSummary({ id: 2 }),
				makeBacklogItemSummary({ id: 3 }),
			]);
			const { req, res, getJson } = makeReqRes("/api/backlog");

			await listItems(req, res);

			expect(getJson().map((item) => item.id)).toEqual([3, 2, 1]);
			expect(mockSearchBacklog).not.toHaveBeenCalled();
		});
	});

	describe("status filter", () => {
		const open = ["todo", "in-progress"];
		const completed = ["done", "wontdo"];

		it.each([
			["/api/items", open],
			["/api/items?filter=bogus", open],
			["/api/items?filter=done", completed],
			["/api/items?filter=all", undefined],
		])("passes %s's statuses to the list query", async (url, statuses) => {
			mockLoadBacklog.mockResolvedValue([]);
			const { req, res } = makeReqRes(url);

			await listItems(req, res);

			expect(mockLoadBacklog).toHaveBeenCalledWith("/server/repo", statuses);
		});

		it("marks the order's ends among the listed items", async () => {
			mockLoadBacklog.mockResolvedValue(
				[2, 3].map((id) =>
					makeBacklogItemSummary({ id, status: "todo", origin: "repo" }),
				),
			);
			const { req, res, getJson } = makeReqRes("/api/items");

			await listItems(req, res);

			expect(
				getJson().map(({ id, firstInOrder, lastInOrder }) => ({
					id,
					firstInOrder,
					lastInOrder,
				})),
			).toEqual([
				{ id: 3, lastInOrder: true },
				{ id: 2, firstInOrder: true },
			]);
		});

		it.each([
			["/api/items?q=foo", open],
			["/api/items?q=foo&filter=done", completed],
			["/api/items?q=foo&filter=all", undefined],
		])("passes %s's statuses to the search query", async (url, statuses) => {
			mockSearchBacklog.mockResolvedValue([]);
			const { req, res } = makeReqRes(url);

			await listItems(req, res);

			expect(mockSearchBacklog).toHaveBeenCalledWith(
				"foo",
				"/server/repo",
				statuses,
			);
		});
	});

	describe("when searching with a query", () => {
		it("returns matching items in descending-id order", async () => {
			mockSearchBacklog.mockResolvedValue([
				makeBacklogItemSummary({ id: 5 }),
				makeBacklogItemSummary({ id: 9 }),
			]);
			const { req, res, getJson } = makeReqRes("/api/backlog?q=foo");

			await listItems(req, res);

			expect(mockSearchBacklog).toHaveBeenCalledWith("foo", "/server/repo", [
				"todo",
				"in-progress",
			]);
			expect(getJson().map((item) => item.id)).toEqual([9, 5]);
			expect(mockLoadBacklog).not.toHaveBeenCalled();
		});
	});

	describe("when the request names a cwd", () => {
		it("loads that repo's items without the process-wide backlog dir", async () => {
			mockLoadBacklog.mockResolvedValue([]);
			const { req, res } = makeReqRes("/api/items?cwd=%2Frepos%2Fother");

			await listItems(req, res);

			expect(mockLoadBacklog).toHaveBeenCalledWith("/repos/other", [
				"todo",
				"in-progress",
			]);
		});
	});
});
