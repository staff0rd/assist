import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { loadConfig } from "../../../shared/loadConfig";
import type * as loadConfigMockModule from "../../../test/mocks/loadConfigMock";
import { makeAssistConfig } from "../../../test/mothers/makeAssistConfig";
import { reviewProposedSlackMessage } from "../../slack/reviewProposedSlackMessage";
import { slack } from "./slack";

vi.mock("../../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);
vi.mock("../resolveDevDir", () => ({ resolveDevDir: () => dir }));
vi.mock("../shared", () => ({ getRepoName: () => "widgets" }));
vi.mock("../../slack/reviewProposedSlackMessage", () => ({
	reviewProposedSlackMessage: vi.fn(),
}));

const review = vi.mocked(reviewProposedSlackMessage);
const error = vi.spyOn(console, "error").mockImplementation(() => {});
vi.spyOn(console, "log").mockImplementation(() => {});
vi.spyOn(process, "exit").mockImplementation(() => {
	throw new Error("process.exit");
});

let dir: string;

beforeEach(() => {
	vi.clearAllMocks();
	dir = mkdtempSync(join(tmpdir(), "devlog-slack-"));
	vi.stubEnv("ASSIST_STORE_DIR", dir);
	vi.mocked(loadConfig).mockReturnValue(
		makeAssistConfig({ devlog: { slack: "#devlog" } }),
	);
	mkdirSync(join(dir, "widgets"));
	writeFileSync(
		join(dir, "widgets", "2026-w33.md"),
		"---\ntitle: Widgets\nadded:\n  - text: A widget\n---\nThe lede.\n",
	);
});

afterEach(() => {
	vi.unstubAllEnvs();
	rmSync(dir, { recursive: true, force: true });
});

it("previews the parent and reply with the channel id", async () => {
	await slack("2026-W33", { channelId: "C012AB3CD" });

	expect(review.mock.calls.map(([target]) => target)).toEqual([
		expect.objectContaining({ channel: "#devlog", channelId: "C012AB3CD" }),
		expect.objectContaining({ channel: "#devlog", channelId: "C012AB3CD" }),
	]);
});

it("names the channel to resolve, without previewing, when its id is missing", async () => {
	await expect(slack("2026-W33")).rejects.toThrow("process.exit");

	expect(review).not.toHaveBeenCalled();
	expect(error).toHaveBeenCalledWith(
		expect.stringContaining("#devlog needs its Slack id"),
	);
});
