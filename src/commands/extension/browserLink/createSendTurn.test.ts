import { describe, expect, it, vi } from "vitest";
import { createSendTurn } from "./createSendTurn";

describe("createSendTurn", () => {
	it("refuses a second submission, and takes an answer given meanwhile once the first is over", async () => {
		const take = vi.fn();
		const turn = createSendTurn(take);
		let finish = () => {};
		const running = turn.run(() => new Promise((done) => (finish = done)));
		await expect(turn.run(async () => {})).rejects.toThrow(
			"already being sent",
		);
		expect(() => turn.answer("close")).toThrow("already being sent");
		expect(take).not.toHaveBeenCalled();
		finish();
		await running;
		expect(take).toHaveBeenCalledExactlyOnceWith("close");
	});

	it("answers once something was sent, before the site has decided", async () => {
		const turn = createSendTurn(vi.fn());
		const undecided = new Promise<void>(() => {});
		await expect(
			turn.run((onSent) => {
				onSent();
				return undecided;
			}),
		).resolves.toBeUndefined();
	});

	it("passes on why nothing was sent, and lets the user try again", async () => {
		const turn = createSendTurn(vi.fn());
		const failing = turn.run(async () => {
			throw new Error("the tab moved");
		});
		await expect(failing).rejects.toThrow("the tab moved");
		await expect(turn.run(async () => {})).resolves.toBeUndefined();
	});
});
