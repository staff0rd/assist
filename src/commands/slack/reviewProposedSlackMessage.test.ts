import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import { parseSlackThreadRef } from "./parseSlackThreadRef";
import { reviewProposedSlackMessage } from "./reviewProposedSlackMessage";

vi.mock("../sessions/shared/awaitPreviewApproval", () => ({
	awaitPreviewApproval: vi.fn(),
}));

const PERMALINK =
	"https://example.slack.com/archives/C012AB3CD/p1712345678123456";
const REPLY_PERMALINK =
	"https://example.slack.com/archives/C012AB3CD/p1712345999123456?thread_ts=1712345678.123456&cid=C012AB3CD";

beforeEach(() => {
	vi.clearAllMocks();
	vi.stubEnv("ASSIST_SESSION", "1");
	vi.stubEnv("ASSIST_SESSION_ID", "s1");
});

afterEach(() => {
	vi.unstubAllEnvs();
});

async function previewed(
	threadRef?: string,
	part?: { index: number; total: number },
	channel = "#eng",
) {
	const thread = threadRef ? parseSlackThreadRef(threadRef) : undefined;
	await reviewProposedSlackMessage(
		{ channel, channelId: "C012AB3CD", thread, part },
		"hello",
		"/tmp/eng.md",
	);
	const { title, titleLink } = vi.mocked(awaitPreviewApproval).mock.calls[0][1];
	return { title, titleLink };
}

describe("reviewProposedSlackMessage title", () => {
	it.each([
		["a permalink", PERMALINK],
		["a reply permalink", REPLY_PERMALINK],
	])("links the word thread for %s", async (_, url) => {
		expect(await previewed(url)).toEqual({
			title: "Reply in #eng (C012AB3CD) thread",
			titleLink: { reference: "thread", url },
		});
	});

	it("links the thread on each part, keeping its position", async () => {
		expect(await previewed(PERMALINK, { index: 1, total: 3 })).toEqual({
			title: "Reply in #eng (C012AB3CD) thread (1/3)",
			titleLink: { reference: "thread", url: PERMALINK },
		});
	});

	it("keeps the ts in the title, unlinked, for a bare ts", async () => {
		expect(await previewed("1712345678.123456")).toEqual({
			title: "Reply in #eng (C012AB3CD) thread 1712345678.123456",
			titleLink: undefined,
		});
	});

	it("has no link when the message is not a thread reply", async () => {
		expect(await previewed()).toEqual({
			title: "Post to #eng (C012AB3CD)",
			titleLink: undefined,
		});
	});

	it("shows the id once when the channel was given as an id", async () => {
		expect((await previewed(undefined, undefined, "C012AB3CD")).title).toBe(
			"Post to C012AB3CD",
		);
	});
});
