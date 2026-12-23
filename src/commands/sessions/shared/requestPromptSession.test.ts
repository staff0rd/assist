import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestPromptSession } from "./requestPromptSession";
import { requestSession } from "./requestSession";

vi.mock("./requestSession", () => ({
	requestSession: vi.fn(async () => "9"),
}));

describe("requestPromptSession", () => {
	beforeEach(() => vi.clearAllMocks());

	it("launches the prompt on the given harness", async () => {
		await requestPromptSession("fix it", "/repo", {
			harness: "codex",
			launchedFrom: "3",
		});

		expect(requestSession).toHaveBeenCalledWith({
			type: "create",
			prompt: "fix it",
			cwd: "/repo",
			harness: "codex",
			inPlace: false,
			launchedFrom: "3",
		});
	});
});
