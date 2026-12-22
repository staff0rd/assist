// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PendingRuleChange } from "../../../../../rules/types";
import { clearClientFailures } from "../../clientFailures/recordClientFailure";
import { useRuleChanges } from "./useRuleChanges";

const POLL_MS = 5000;

const pendingDelete = (id: string): PendingRuleChange => ({
	id,
	change: { kind: "delete", scopeId: "global", rule: { title: id, text: id } },
});

const first = pendingDelete("first");
const second = pendingDelete("second");

const list = vi.fn<() => Promise<Response>>();
const post = vi.fn<(url: string) => Promise<Response>>();

const listed = (...changes: PendingRuleChange[]) => Response.json({ changes });

function heldList(): (res: Response) => void {
	let release: (res: Response) => void = () => {};
	list.mockImplementationOnce(
		() =>
			new Promise((resolve) => {
				release = resolve;
			}),
	);
	return (res) => release(res);
}

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

async function renderChanges(onApplied = () => {}) {
	const hook = renderHook(({ cwd }) => useRuleChanges(cwd, onApplied), {
		initialProps: { cwd: "/repo" },
	});
	await advance(0);
	return hook;
}

beforeEach(() => {
	vi.useFakeTimers();
	vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
		if (!url.includes("/api/rules/changes")) return Response.json({});
		return init?.method === "POST" ? post(url) : list();
	});
	post.mockImplementation(async () => Response.json({ ok: true }));
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	list.mockReset();
	post.mockReset();
	clearClientFailures();
});

describe("useRuleChanges", () => {
	it("shows a change filed elsewhere while the page is open", async () => {
		list.mockImplementation(async () => listed(first));
		const { result } = await renderChanges();
		expect(result.current.changes).toEqual([first]);

		list.mockImplementation(async () => listed(first, second));
		await advance(POLL_MS);
		expect(result.current.changes).toEqual([first, second]);
	});

	it("keeps the current list in place while a refresh is in flight", async () => {
		list.mockImplementation(async () => listed(first));
		const { result } = await renderChanges();
		const before = result.current.changes;

		const release = heldList();
		await advance(POLL_MS);
		expect(list).toHaveBeenCalledTimes(2);
		expect(result.current.changes).toBe(before);

		await act(async () => release(listed(first)));
		expect(result.current.changes).toBe(before);
	});

	it.each([
		["an error response", async () => new Response("{}", { status: 500 })],
		["a network failure", () => Promise.reject(new Error("offline"))],
	])("keeps the list and polls again after %s", async (_name, fail) => {
		list.mockImplementation(async () => listed(first));
		const { result } = await renderChanges();

		list.mockImplementationOnce(fail);
		await advance(POLL_MS);
		expect(result.current.changes).toEqual([first]);

		list.mockImplementation(async () => listed(first, second));
		await advance(POLL_MS);
		expect(result.current.changes).toEqual([first, second]);
	});

	it.each(["approve", "reject"] as const)(
		"does not bring back a change after %s when an older refresh lands late",
		async (decision) => {
			list.mockImplementation(async () => listed(first, second));
			const { result } = await renderChanges();

			const release = heldList();
			await advance(POLL_MS);
			await act(async () => {
				await result.current.decide(first.id, decision);
			});
			expect(result.current.changes).toEqual([second]);

			list.mockImplementation(async () => listed(second));
			await act(async () => release(listed(first, second)));
			expect(result.current.changes).toEqual([second]);
			await advance(POLL_MS);
			expect(result.current.changes).toEqual([second]);
		},
	);

	it("shows a change again when its decision never reached the server", async () => {
		list.mockImplementation(async () => listed(first));
		const { result } = await renderChanges();

		post.mockRejectedValueOnce(new Error("offline"));
		await act(async () => {
			expect(await result.current.decide(first.id, "reject")).toBe("offline");
		});
		await advance(POLL_MS);
		expect(result.current.changes).toEqual([first]);
	});

	it("lists a change proposed here once when a refresh saw it first", async () => {
		list.mockImplementation(async () => listed());
		const { result } = await renderChanges();

		let release: (res: Response) => void = () => {};
		post.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					release = resolve;
				}),
		);
		let proposed: Promise<unknown> = Promise.resolve();
		act(() => {
			proposed = result.current.propose(first.change);
		});
		list.mockImplementation(async () => listed(first));
		await advance(POLL_MS);
		await act(async () => {
			release(Response.json({ change: first }));
			await proposed;
		});
		expect(result.current.changes).toEqual([first]);
	});

	it("clears the list and ignores the old repo's refresh on a repo change", async () => {
		list.mockImplementation(async () => listed(first));
		const { result, rerender } = await renderChanges();

		const release = heldList();
		await advance(POLL_MS);
		list.mockImplementation(async () => listed(second));
		rerender({ cwd: "/other" });
		expect(result.current.changes).toEqual([]);
		await act(async () => release(listed(first)));
		await advance(0);
		expect(result.current.changes).toEqual([second]);
	});
});
