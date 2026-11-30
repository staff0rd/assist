import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestRefineUpdate } from "./refine/requestRefineUpdate";
import { refineReply } from "./refineReply";

vi.mock("./refine/requestRefineUpdate", () => ({
	requestRefineUpdate: vi.fn(),
}));

const requestMock = vi.mocked(requestRefineUpdate);

describe("refineReply", () => {
	beforeEach(() => {
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(() => {});
		vi.stubEnv("ASSIST_SESSION_ID", "7");
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
		vi.clearAllMocks();
		process.exitCode = undefined;
	});

	it("sends the revision and reply to this session's refine pane", async () => {
		requestMock.mockResolvedValue({ ok: true, message: "Updated" });
		await refineReply("acme/widgets#14", "2", {
			revise: "New wording",
			reply: "Narrowed it",
		});
		expect(requestMock).toHaveBeenCalledWith("7", {
			repo: "acme/widgets",
			number: 14,
			criterion: 2,
			revised: "New wording",
			reply: "Narrowed it",
		});
		expect(process.exitCode).toBeUndefined();
	});

	it.each([
		["14", "2", { reply: "x" }],
		["acme/widgets#14", "0", { reply: "x" }],
		["acme/widgets#14", "2", {}],
	])("refuses %s %s %j", async (story, criterion, options) => {
		await refineReply(story, criterion, options);
		expect(requestMock).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
	});

	it("refuses outside an assist session", async () => {
		vi.stubEnv("ASSIST_SESSION_ID", "");
		await refineReply("acme/widgets#14", "2", { reply: "x" });
		expect(requestMock).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
	});

	it("reports the daemon's refusal", async () => {
		requestMock.mockResolvedValue({ ok: false, message: "no pane" });
		await refineReply("acme/widgets#14", "2", { reply: "x" });
		expect(console.error).toHaveBeenCalledWith("Error: no pane");
		expect(process.exitCode).toBe(1);
	});
});
