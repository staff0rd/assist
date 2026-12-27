import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHeldRequests } from "./createHeldRequests";

const waiting = { waitingTo: "act on unsplash.com", id: "r1", held: true };
const result = { status: 200, body: { ok: true } };

const listener = () => ({ write: vi.fn() });

function setup() {
	const closePrompt = vi.fn();
	const held = createHeldRequests(closePrompt, 60_000);
	const first = listener();
	const request = held.open(first);
	return { closePrompt, held, first, request };
}

describe("createHeldRequests", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("moves an open request to another process, which gets the result", () => {
		const { held, first, request, closePrompt } = setup();
		request.write(waiting);
		const second = listener();
		expect(held.resume("r1", second)).toBeDefined();
		request.left();
		request.write({ answered: waiting.waitingTo });
		request.write(result);
		expect(first.write.mock.calls).toEqual([[waiting], [{ handedOver: true }]]);
		expect(second.write.mock.calls).toEqual([
			[waiting],
			[{ answered: waiting.waitingTo }],
			[result],
		]);
		expect(closePrompt).not.toHaveBeenCalled();
	});

	it("keeps a result for a process that takes over just after it", () => {
		const { held, request } = setup();
		request.write(waiting);
		request.write(result);
		const second = listener();
		held.resume("r1", second);
		expect(second.write.mock.calls).toEqual([[result]]);
		vi.advanceTimersByTime(60_000);
		expect(held.resume("r1", listener())).toBeUndefined();
	});

	it("closes the prompt at once when its only process goes away", () => {
		const { request, closePrompt } = setup();
		request.write(waiting);
		request.left();
		expect(closePrompt).toHaveBeenCalledExactlyOnceWith("r1");
	});

	it("closes a prompt that opens after its process went away", () => {
		const { request, closePrompt } = setup();
		request.left();
		expect(closePrompt).not.toHaveBeenCalled();
		request.write(waiting);
		expect(closePrompt).toHaveBeenCalledExactlyOnceWith("r1");
	});

	it.each([
		[true, 0],
		[false, 1],
	])(
		"gives a restarted daemon time to take over again (it does: %s)",
		(resumes, closes) => {
			const { held, request, closePrompt } = setup();
			request.write(waiting);
			held.resume("r1", listener())?.left();
			vi.advanceTimersByTime(59_000);
			if (resumes) held.resume("r1", listener());
			vi.advanceTimersByTime(60_000);
			expect(closePrompt).toHaveBeenCalledTimes(closes);
		},
	);
});
