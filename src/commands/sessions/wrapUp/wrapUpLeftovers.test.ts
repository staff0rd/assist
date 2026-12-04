import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendToDaemon } from "../daemon/sendToDaemon";
import { wrapUpLeftovers } from "./wrapUpLeftovers";

vi.mock("../daemon/sendToDaemon", () => ({ sendToDaemon: vi.fn() }));
vi.mock("../daemon/appendDaemonLog", () => ({ appendDaemonLog: vi.fn() }));

describe("wrapUpLeftovers", () => {
	beforeEach(() => {
		process.env.ASSIST_SESSION = "1";
		process.env.ASSIST_SESSION_ID = "s1";
		vi.mocked(sendToDaemon).mockResolvedValue(undefined);
		vi.spyOn(console, "error").mockImplementation(() => {});
		vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.clearAllMocks();
		delete process.env.ASSIST_SESSION;
		delete process.env.ASSIST_SESSION_ID;
		process.exitCode = undefined;
	});

	it("refuses with a reason when given no item", async () => {
		await wrapUpLeftovers({ item: [] });

		expect(sendToDaemon).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
		expect(console.error).toHaveBeenCalledWith(
			expect.stringContaining("needs at least one --item"),
		);
	});

	it("refuses when every item is blank", async () => {
		await wrapUpLeftovers({ item: ["  "] });

		expect(sendToDaemon).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
	});

	it("records the items against the current session", async () => {
		await wrapUpLeftovers({ item: ["commit retro.md", "post to Slack?"] });

		expect(sendToDaemon).toHaveBeenCalledWith({
			type: "set-leftovers",
			sessionId: "s1",
			leftovers: ["commit retro.md", "post to Slack?"],
		});
		expect(process.exitCode).toBeUndefined();
	});
});
