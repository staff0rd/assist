import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeSession } from "../closeSession";
import { wrapUpDone } from "./wrapUpDone";

vi.mock("../closeSession", () => ({ closeSession: vi.fn() }));

describe("wrapUpDone", () => {
	beforeEach(() => {
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.clearAllMocks();
		process.exitCode = undefined;
	});

	it("closes the current session", async () => {
		await wrapUpDone({ item: [] });

		expect(closeSession).toHaveBeenCalledOnce();
		expect(process.exitCode).toBeUndefined();
	});

	it("refuses with a reason when given an item", async () => {
		await wrapUpDone({ item: ["uncommitted retro.md"] });

		expect(closeSession).not.toHaveBeenCalled();
		expect(process.exitCode).toBe(1);
		expect(console.error).toHaveBeenCalledWith(
			expect.stringContaining("takes no --item"),
		);
	});
});
