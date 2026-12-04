import { describe, expect, it } from "vitest";
import { makeSessionInfo } from "../../../../../../../test/mothers/makeSessionInfo";
import { wrapUpTally } from "./wrapUpTally";

describe("wrapUpTally", () => {
	it("counts linked-node sessions like local ones", () => {
		const sessions = [
			makeSessionInfo({ id: "pc-windows:3", wrapUp: "sent" }),
			makeSessionInfo({ id: "pc-windows:4", leftovers: ["stale draft"] }),
		];

		expect(
			wrapUpTally(["1", "pc-windows:3", "pc-windows:4"], sessions),
		).toEqual({ closed: 1, leftovers: 1, wrappingUp: 1, unreachable: 0 });
	});

	it("counts sessions on a disconnected node as unreachable, not closed", () => {
		expect(
			wrapUpTally(["1", "pc-windows:3"], [], new Set(["pc-windows"])),
		).toEqual({ closed: 1, leftovers: 0, wrappingUp: 0, unreachable: 1 });
	});
});
