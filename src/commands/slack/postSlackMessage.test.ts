import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";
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

beforeAll(() => {
	dir = mkdtempSync(join(tmpdir(), "slack-post-"));
	process.env.ASSIST_STORE_DIR = dir;
});

afterAll(() => {
	process.env.ASSIST_STORE_DIR = storeDir;
	rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
	vi.clearAllMocks();
	review.mockResolvedValue(undefined);
});

function part(name: string, contents: string): string {
	const path = join(dir, name);
	writeFileSync(path, contents);
	return path;
}

const slackDir = () => join(dir, "slack");

describe("postSlackMessage with --parts", () => {
	it("previews each part in thread order, then prints every working file", async () => {
		await postSlackMessage("#eng", {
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
			"Approved for #eng. The 3 bodies to post, in thread order, are at:",
			`1/3 ${join(slackDir(), "eng-1.md")}`,
			`2/3 ${join(slackDir(), "eng-2.md")}`,
			`3/3 ${join(slackDir(), "eng-3.md")}`,
			"Post 1/3 to #eng, then the rest with the thread_ts it returns.",
		]);
		expect(readFileSync(join(slackDir(), "eng-2.md"), "utf8")).toBe("two\n");
	});

	it("applies the resolved thread_ts to every part and names it in the approved output", async () => {
		await postSlackMessage("#eng", {
			parts: [part("a.md", "one"), part("b.md", "two")],
			thread: { ts: "1712345678.123456" },
		});

		expect(review.mock.calls.map(([target]) => target.thread?.ts)).toEqual([
			"1712345678.123456",
			"1712345678.123456",
		]);
		expect(mockLog.mock.calls.map(([line]) => line)).toEqual([
			"Approved for #eng (thread_ts 1712345678.123456). The 2 bodies to post, in thread order, are at:",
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
			postSlackMessage("#eng", { body: "hi", parts: [part("a.md", "one")] }),
		).rejects.toThrow("process.exit");

		expect(review).not.toHaveBeenCalled();
		expect(mockError).toHaveBeenCalledWith(
			"Error: --parts cannot be combined with --body.",
		);
	});

	it("rejects a missing part file before any pane opens", async () => {
		await expect(
			postSlackMessage("#eng", {
				parts: [part("a.md", "one"), join(dir, "missing.md")],
			}),
		).rejects.toThrow("process.exit");

		expect(review).not.toHaveBeenCalled();
	});
});

describe("postSlackMessage with --body", () => {
	it("previews the single body and prints its working file", async () => {
		await postSlackMessage("#eng", { body: "hello" });

		expect(review).toHaveBeenCalledTimes(1);
		expect(review.mock.calls[0][0]).toEqual({
			channel: "#eng",
			thread: undefined,
		});
		expect(mockLog.mock.calls.map(([line]) => line)).toEqual([
			"Approved for #eng. The body to post is at:",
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
			await postSlackMessage("#eng", { body: "hi", thread, alsoToChannel });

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
				body: "hi",
				thread,
				alsoToChannel: requested,
			});

			expect(mockLog.mock.calls.map(([logged]) => logged)).toEqual([
				line,
				"Approved for #eng (thread_ts 1712345678.123456). The body to post is at:",
				join(slackDir(), "eng.md"),
			]);
		},
	);

	it("takes the requested value when there is no preview", async () => {
		await postSlackMessage("#eng", { body: "hi", thread, alsoToChannel: true });

		expect(mockLog.mock.calls[0][0]).toBe(YES);
	});

	it("is rejected without --thread before any pane opens", async () => {
		await expect(
			postSlackMessage("#eng", { body: "hi", alsoToChannel: true }),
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
		await postSlackMessage("#fresh", { parts: [part("a.md", "one")] });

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
				parts: [
					part("a.md", "one"),
					part("b.md", "two"),
					part("c.md", "three"),
				],
			}),
		).rejects.toThrow("process.exit");
		vi.clearAllMocks();

		await postSlackMessage("#skip", {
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
					parts: [part("a.md", "one"), part("b.md", "two")],
					thread,
				}),
			).rejects.toThrow("process.exit");
			vi.clearAllMocks();

			await postSlackMessage("#choice", {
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
				parts: [part("a.md", "one"), part("b.md", "two")],
			}),
		).rejects.toThrow("process.exit");
		vi.clearAllMocks();

		await postSlackMessage("#change", {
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
				parts: [part("a.md", "one"), part("b.md", "two")],
			}),
		).rejects.toThrow("process.exit");
		vi.clearAllMocks();

		await postSlackMessage("#iso-other", {
			parts: [part("a.md", "one"), part("b.md", "two")],
		});
		await postSlackMessage("#iso", {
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
		await postSlackMessage("#again", { parts: parts() });
		vi.clearAllMocks();

		await postSlackMessage("#again", { parts: parts() });

		expect(previewed()).toEqual([
			[1, "one"],
			[2, "two"],
		]);
	});
});
