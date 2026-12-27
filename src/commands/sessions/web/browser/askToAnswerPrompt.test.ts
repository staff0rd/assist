import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserRequest } from "../../../extension/browserLink/types";
import { createBrowserLink } from "./createBrowserLink";
import type { LinkSocket } from "./LinkSocket";

type Sent = { type: string; id: string };

const browser = { id: "a", name: "Firefox 146.0", agentProfile: "agent" };
const ask = { domain: "x.com", tab: "X", remote: true };

async function waitingRequest(
	progress: object,
	request: BrowserRequest = { op: "read" },
) {
	const link = createBrowserLink();
	const events = new EventEmitter();
	const sent: Sent[] = [];
	const ws = Object.assign(events, {
		send: (data: string) => sent.push(JSON.parse(data)),
	});
	link.attach(ws as unknown as LinkSocket);
	const receive = (message: object) =>
		events.emit("message", JSON.stringify(message));
	receive({ type: "hello", version: "1", browser });
	const onGrant = vi.fn();
	const reply = link.request(request, 60_000, "a", onGrant);
	reply.catch(() => undefined);
	await vi.advanceTimersByTimeAsync(0);
	const { id } = sent[0];
	receive({ type: "grant", id, state: "waiting", ...progress });
	return { link, events, sent, receive, onGrant, reply, id };
}

const site = { wants: "act on x.com" };

describe("askToAnswerPrompt", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "log").mockImplementation(() => undefined);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("passes on what the prompt asks and in which browser", async () => {
		const { onGrant } = await waitingRequest({ ...site, ask });
		expect(onGrant).toHaveBeenCalledWith(
			expect.objectContaining({ ask: { ...ask, browser } }),
		);
	});

	it.each([
		["run a script on x.com", "return 1"],
		["act on x.com", undefined],
	])("passes on the script it sent when asked to %s", async (wants, script) => {
		const run: BrowserRequest = { op: "run", code: "return 1" };
		for (const progress of [{ wants }, { wants, ask }]) {
			const { onGrant } = await waitingRequest(progress, run);
			expect(onGrant.mock.calls[0][0].ask.script).toBe(script);
		}
	});

	it.each(["allow", "run", "allow-hour", "deny", "close"] as const)(
		"sends %s to the extension and returns its reply",
		async (answer) => {
			const { link, sent, receive, id } = await waitingRequest({
				...site,
				ask,
			});
			const answered = link.answerPrompt(id, answer, 1000);
			await vi.advanceTimersByTimeAsync(0);
			const message = sent[1];
			expect(message).toMatchObject({
				type: "answer-prompt",
				prompt: id,
				answer,
			});
			receive({ type: "response", id: message.id, ok: false, error: "no" });
			await expect(answered).resolves.toMatchObject({ error: "no" });
		},
	);

	it("marks a prompt from an older extension as one it cannot allow", async () => {
		const { link, onGrant, id, sent } = await waitingRequest(site);
		expect(onGrant).toHaveBeenCalledWith(
			expect.objectContaining({
				ask: { remote: false, outdated: true, browser },
			}),
		);
		await expect(link.answerPrompt(id, "allow", 1000)).rejects.toThrow(
			"has to be answered in Firefox",
		);
		expect(sent).toHaveLength(1);
	});

	it.each([
		["deny", "assist was not allowed to act on x.com"],
		["close", "without answering it"],
	] as const)(
		"ends an older extension's request itself on %s",
		async (answer, error) => {
			const { link, id, reply } = await waitingRequest(site);
			await expect(link.answerPrompt(id, answer, 1000)).resolves.toMatchObject({
				ok: true,
			});
			await expect(reply).resolves.toMatchObject({
				ok: false,
				error: expect.stringContaining(error),
			});
		},
	);

	it.each([
		["deny", { ok: true, result: { tabUrl: "", outcome: "declined" } }],
		[
			"close",
			{ ok: false, error: expect.stringContaining("without answering it") },
		],
	] as const)(
		"ends an older extension's script request itself on %s",
		async (answer, expected) => {
			const { link, onGrant, id, reply } = await waitingRequest({
				wants: "run a script on x.com",
			});
			expect(onGrant.mock.calls[0][0].ask).toMatchObject({ outdated: true });
			for (const only of ["run", "allow-hour"] as const)
				await expect(link.answerPrompt(id, only, 1000)).rejects.toThrow(
					"has to be answered in Firefox",
				);
			await link.answerPrompt(id, answer, 1000);
			await expect(reply).resolves.toMatchObject(expected);
		},
	);

	it("refuses once Firefox answered or the browser went away", async () => {
		const answered = await waitingRequest({ ...site, ask });
		answered.receive({
			type: "grant",
			id: answered.id,
			state: "answered",
			...site,
		});
		await expect(
			answered.link.answerPrompt(answered.id, "allow", 1000),
		).rejects.toMatchObject({ status: 404 });

		const lost = await waitingRequest({ ...site, ask });
		lost.events.emit("close");
		await expect(lost.reply).rejects.toMatchObject({ status: 502 });
		await expect(
			lost.link.answerPrompt(lost.id, "allow", 1000),
		).rejects.toMatchObject({ status: 404 });
	});
});
