import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { InvalidArgumentError } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";
import { makeAssistConfig } from "../../test/mothers/makeAssistConfig";
import { parseSlackChannelId } from "./parseSlackChannelId";
import { parseSlackThreadRef } from "./parseSlackThreadRef";
import { postSlackMessage } from "./postSlackMessage";
import { reviewProposedSlackMessage } from "./reviewProposedSlackMessage";

vi.mock("../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);
vi.mock("./reviewProposedSlackMessage", () => ({
	reviewProposedSlackMessage: vi.fn(),
}));

const review = vi.mocked(reviewProposedSlackMessage);

vi.spyOn(process, "exit").mockImplementation(() => {
	throw new Error("process.exit");
});
const mockError = vi.spyOn(console, "error").mockImplementation(() => {});
const mockLog = vi.spyOn(console, "log").mockImplementation(() => {});

let dir: string;
const storeDir = process.env.ASSIST_STORE_DIR;

afterEach(() => {
	process.env.ASSIST_STORE_DIR = storeDir;
	rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
	dir = mkdtempSync(join(tmpdir(), "slack-post-"));
	process.env.ASSIST_STORE_DIR = dir;
	vi.clearAllMocks();
	review.mockResolvedValue(undefined);
});

function part(name: string, contents: string): string {
	const path = join(dir, name);
	writeFileSync(path, contents);
	return path;
}

const ID = "C012AB3CD";
const slackDir = () => join(dir, "slack");

describe("postSlackMessage with --parts", () => {
	it("previews each part in thread order, then prints every working file", async () => {
		await postSlackMessage("#eng", {
			channelId: ID,
			parts: [part("a.md", "one"), part("b.md", "two"), part("c.md", "three")],
		});

		expect(
			review.mock.calls.map(([target, body]) => [target.part, body]),
		).toEqual([
			[{ index: 1, total: 3 }, "one"],
			[{ index: 2, total: 3 }, "two"],
			[{ index: 3, total: 3 }, "three"],
		]);
		expect(mockLog.mock.calls.map(([line]) => line)).toEqual([
			"Approved for #eng (C012AB3CD). The 3 bodies to post, in thread order, are at:",
			`1/3 ${join(slackDir(), "eng-1.md")}`,
			`2/3 ${join(slackDir(), "eng-2.md")}`,
			`3/3 ${join(slackDir(), "eng-3.md")}`,
			"Post 1/3 to #eng (C012AB3CD), then the rest with the thread_ts it returns.",
		]);
		expect(readFileSync(join(slackDir(), "eng-2.md"), "utf8")).toBe("two\n");
	});

	it("applies the resolved thread_ts to every part and names it in the approved output", async () => {
		await postSlackMessage("#eng", {
			channelId: ID,
			parts: [part("a.md", "one"), part("b.md", "two")],
			thread: { ts: "1712345678.123456" },
		});

		expect(review.mock.calls.map(([target]) => target.thread?.ts)).toEqual([
			"1712345678.123456",
			"1712345678.123456",
		]);
		expect(mockLog.mock.calls.map(([line]) => line)).toEqual([
			"Approved for #eng (C012AB3CD) (thread_ts 1712345678.123456). The 2 bodies to post, in thread order, are at:",
			`1/2 ${join(slackDir(), "eng-1.md")} — Also send to channel: no (reply_broadcast false)`,
			`2/2 ${join(slackDir(), "eng-2.md")} — Also send to channel: no (reply_broadcast false)`,
			"Post every part as a reply with thread_ts 1712345678.123456, and the reply_broadcast beside its path.",
		]);
	});

	it("prints no approved path when a part is rejected", async () => {
		review.mockResolvedValueOnce(undefined).mockImplementationOnce(() => {
			throw new Error("process.exit");
		});

		await expect(
			postSlackMessage("#eng", {
				channelId: ID,
				parts: [
					part("a.md", "one"),
					part("b.md", "two"),
					part("c.md", "three"),
				],
			}),
		).rejects.toThrow("process.exit");

		expect(review).toHaveBeenCalledTimes(2);
		expect(mockLog).not.toHaveBeenCalled();
	});

	it("rejects --parts combined with --body before any pane opens", async () => {
		await expect(
			postSlackMessage("#eng", {
				channelId: ID,
				body: "hi",
				parts: [part("a.md", "one")],
			}),
		).rejects.toThrow("process.exit");

		expect(review).not.toHaveBeenCalled();
		expect(mockError).toHaveBeenCalledWith(
			"Error: --parts cannot be combined with --body.",
		);
	});

	it("rejects a missing part file before any pane opens", async () => {
		await expect(
			postSlackMessage("#eng", {
				channelId: ID,
				parts: [part("a.md", "one"), join(dir, "missing.md")],
			}),
		).rejects.toThrow("process.exit");

		expect(review).not.toHaveBeenCalled();
	});
});

describe("postSlackMessage with --body", () => {
	it("previews the single body and prints its working file", async () => {
		await postSlackMessage("#eng", {
			channelId: ID,
			body: "hello",
		});

		expect(review).toHaveBeenCalledTimes(1);
		expect(review.mock.calls[0][0]).toEqual({
			channel: "#eng",
			channelId: ID,
			thread: undefined,
		});
		expect(mockLog.mock.calls.map(([line]) => line)).toEqual([
			"Approved for #eng (C012AB3CD). The body to post is at:",
			join(slackDir(), "eng.md"),
		]);
	});
});

describe("postSlackMessage with --also-to-channel", () => {
	const thread = { ts: "1712345678.123456" };
	const YES = "Also send to channel: yes (reply_broadcast true).";
	const NO = "Also send to channel: no (reply_broadcast false).";

	it.each([
		[undefined, false],
		[true, true],
	])(
		"requests %s as %s on a thread reply's preview",
		async (alsoToChannel, requested) => {
			await postSlackMessage("#eng", {
				channelId: ID,
				body: "hi",
				thread,
				alsoToChannel,
			});

			expect(review.mock.calls[0][0].alsoToChannel).toBe(requested);
		},
	);

	it.each([
		[true, false, NO],
		[false, true, YES],
		[true, undefined, YES],
		[false, undefined, NO],
	])(
		"requested %s, decided %s: prints %s",
		async (requested, decided, line) => {
			review.mockResolvedValue({ decision: "approve", alsoToChannel: decided });

			await postSlackMessage("#eng", {
				channelId: ID,
				body: "hi",
				thread,
				alsoToChannel: requested,
			});

			expect(mockLog.mock.calls.map(([logged]) => logged)).toEqual([
				line,
				"Approved for #eng (C012AB3CD) (thread_ts 1712345678.123456). The body to post is at:",
				join(slackDir(), "eng.md"),
			]);
		},
	);

	it("takes the requested value when there is no preview", async () => {
		await postSlackMessage("#eng", {
			channelId: ID,
			body: "hi",
			thread,
			alsoToChannel: true,
		});

		expect(mockLog.mock.calls[0][0]).toBe(YES);
	});

	it("is rejected without --thread before any pane opens", async () => {
		await expect(
			postSlackMessage("#eng", {
				channelId: ID,
				body: "hi",
				alsoToChannel: true,
			}),
		).rejects.toThrow("process.exit");

		expect(review).not.toHaveBeenCalled();
		expect(mockError).toHaveBeenCalledWith(
			"Error: --also-to-channel needs --thread.",
		);
	});

	it("starts every part at the requested value and prints each part's own choice", async () => {
		review
			.mockResolvedValueOnce({ decision: "approve", alsoToChannel: false })
			.mockResolvedValueOnce({ decision: "approve", alsoToChannel: true });

		await postSlackMessage("#eng", {
			channelId: ID,
			parts: [part("a.md", "one"), part("b.md", "two")],
			thread,
			alsoToChannel: true,
		});

		expect(review.mock.calls.map(([target]) => target.alsoToChannel)).toEqual([
			true,
			true,
		]);
		expect(mockLog.mock.calls.map(([line]) => line).slice(1, 3)).toEqual([
			`1/2 ${join(slackDir(), "eng-1.md")} — Also send to channel: no (reply_broadcast false)`,
			`2/2 ${join(slackDir(), "eng-2.md")} — Also send to channel: yes (reply_broadcast true)`,
		]);
	});

	it("offers no choice on parts that start a new thread", async () => {
		await postSlackMessage("#fresh", {
			channelId: ID,
			parts: [part("a.md", "one")],
		});

		expect(review.mock.calls[0][0].alsoToChannel).toBeUndefined();
	});
});

describe("postSlackMessage --parts re-run after a rejection", () => {
	const rejectSecond = () =>
		review.mockResolvedValueOnce(undefined).mockImplementationOnce(() => {
			throw new Error("process.exit");
		});
	const previewed = () =>
		review.mock.calls.map(([target, body]) => [target.part?.index, body]);

	it("skips an unchanged approved part and resumes at the rejected one", async () => {
		rejectSecond();
		await expect(
			postSlackMessage("#skip", {
				channelId: ID,
				parts: [
					part("a.md", "one"),
					part("b.md", "two"),
					part("c.md", "three"),
				],
			}),
		).rejects.toThrow("process.exit");
		vi.clearAllMocks();

		await postSlackMessage("#skip", {
			channelId: ID,
			parts: [
				part("a.md", "one"),
				part("b.md", "two v2"),
				part("c.md", "three"),
			],
		});

		expect(previewed()).toEqual([
			[2, "two v2"],
			[3, "three"],
		]);
		expect(mockLog.mock.calls.map(([line]) => line).slice(1, 4)).toEqual([
			`1/3 ${join(slackDir(), "skip-1.md")}`,
			`2/3 ${join(slackDir(), "skip-2.md")}`,
			`3/3 ${join(slackDir(), "skip-3.md")}`,
		]);
	});

	it.each([
		[true, false, "yes (reply_broadcast true)"],
		[false, true, "no (reply_broadcast false)"],
	])(
		"keeps a skipped part's choice of %s when the re-run requests %s",
		async (chosen, requested, text) => {
			const thread = { ts: "1712345678.123456" };
			review
				.mockResolvedValueOnce({ decision: "approve", alsoToChannel: chosen })
				.mockImplementationOnce(() => {
					throw new Error("process.exit");
				});
			await expect(
				postSlackMessage("#choice", {
					channelId: ID,
					parts: [part("a.md", "one"), part("b.md", "two")],
					thread,
				}),
			).rejects.toThrow("process.exit");
			vi.clearAllMocks();

			await postSlackMessage("#choice", {
				channelId: ID,
				parts: [part("a.md", "one"), part("b.md", "two v2")],
				thread,
				alsoToChannel: requested,
			});

			expect(previewed()).toEqual([[2, "two v2"]]);
			expect(mockLog.mock.calls[1][0]).toBe(
				`1/2 ${join(slackDir(), "choice-1.md")} — Also send to channel: ${text}`,
			);
		},
	);

	it("re-previews an approved part whose body changed", async () => {
		rejectSecond();
		await expect(
			postSlackMessage("#change", {
				channelId: ID,
				parts: [part("a.md", "one"), part("b.md", "two")],
			}),
		).rejects.toThrow("process.exit");
		vi.clearAllMocks();

		await postSlackMessage("#change", {
			channelId: ID,
			parts: [part("a.md", "one v2"), part("b.md", "two v2")],
		});

		expect(previewed()).toEqual([
			[1, "one v2"],
			[2, "two v2"],
		]);
	});

	it("does not carry an approval to another channel or thread", async () => {
		rejectSecond();
		await expect(
			postSlackMessage("#iso", {
				channelId: ID,
				parts: [part("a.md", "one"), part("b.md", "two")],
			}),
		).rejects.toThrow("process.exit");
		vi.clearAllMocks();

		await postSlackMessage("#iso", {
			channelId: "C0OTHER01",
			parts: [part("a.md", "one"), part("b.md", "two")],
		});
		await postSlackMessage("#iso", {
			channelId: ID,
			parts: [part("a.md", "one"), part("b.md", "two")],
			thread: { ts: "1712345678.123456" },
		});

		expect(previewed()).toEqual([
			[1, "one"],
			[2, "two"],
			[1, "one"],
			[2, "two"],
		]);
	});

	it("previews every part again once the whole batch was approved", async () => {
		const parts = () => [part("a.md", "one"), part("b.md", "two")];
		await postSlackMessage("#again", {
			channelId: ID,
			parts: parts(),
		});
		vi.clearAllMocks();

		await postSlackMessage("#again", {
			channelId: ID,
			parts: parts(),
		});

		expect(previewed()).toEqual([
			[1, "one"],
			[2, "two"],
		]);
	});
});

describe("postSlackMessage channel id", () => {
	const permalink = parseSlackThreadRef(
		"https://example.slack.com/archives/C012AB3CD/p1712345678123456",
	);
	const target = () => {
		const { channel, channelId } = review.mock.calls[0][0];
		return { channel, channelId };
	};

	it.each([
		["--channel-id", "#eng", { channelId: ID }, "#eng"],
		["a channel argument that is an id", ID, {}, ID],
		["a thread permalink", "#eng", { thread: permalink }, "#eng"],
		["a permalink with no channel", undefined, { thread: permalink }, ID],
		["--channel-id with no channel", undefined, { channelId: ID }, ID],
	])("takes it from %s", async (_name, channelArg, options, channel) => {
		vi.mocked(loadConfig).mockReturnValue(
			makeAssistConfig({ slack: { channel: "#general" } }),
		);
		await postSlackMessage(channelArg, { body: "hi", ...options });

		expect(target()).toEqual({ channel, channelId: ID });
	});

	it.each([
		["#eng", {}, "#eng needs its Slack id"],
		["#eng", { thread: { ts: "1712345678.123456" } }, "#eng needs"],
		[undefined, {}, "#general needs its Slack id"],
		["#eng", { channelId: "C0OTHER01", thread: permalink }, "C0OTHER01, C012"],
		["C0OTHER01", { channelId: ID }, "C012AB3CD, C0OTHER01"],
	])(
		"exits before previewing for %s with %j",
		async (arg, options, message) => {
			vi.mocked(loadConfig).mockReturnValue(
				makeAssistConfig({ slack: { channel: "#general" } }),
			);
			await expect(
				postSlackMessage(arg, { body: "hi", ...options }),
			).rejects.toThrow("process.exit");

			expect(review).not.toHaveBeenCalled();
			expect(mockError).toHaveBeenCalledWith(expect.stringContaining(message));
		},
	);

	it.each(["#eng", "general", "C1"])("rejects %s as an id", (value) => {
		expect(() => parseSlackChannelId(value)).toThrow(InvalidArgumentError);
	});
});
