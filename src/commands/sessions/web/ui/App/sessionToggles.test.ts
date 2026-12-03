import { describe, expect, it } from "vitest";
import { sessionToggles } from "./sessionToggles";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";

const backlogActivity = {
	kind: "backlog" as const,
	startedAt: 0,
	phase: 1,
	totalPhases: 3,
};

describe("sessionToggles auto-approve", () => {
	it.each(["draft", "bug", "refine"])(
		"offers an auto-approve toggle, off by default, on a %s session",
		(command) => {
			expect(
				sessionToggles(
					makeSessionInfo({ commandType: "assist", assistArgs: [command] }),
				),
			).toEqual([
				{ key: "autoApprove", label: "Auto start", checked: false },
				{ key: "yolo", label: "Yolo", checked: false },
			]);
		},
	);

	it("captions auto-approve when it is switched on", () => {
		expect(
			sessionToggles(
				makeSessionInfo({
					commandType: "assist",
					assistArgs: ["draft"],
					autoApprove: true,
				}),
			),
		).toEqual([
			{
				key: "autoApprove",
				label: "Auto start",
				checked: true,
				caption: "will auto start",
			},
			{ key: "yolo", label: "Yolo", checked: false },
		]);
	});

	it("offers no auto-approve toggle on other sessions", () => {
		expect(sessionToggles(makeSessionInfo({ commandType: "claude" }))).toEqual(
			[],
		);
	});
});

describe("sessionToggles yolo", () => {
	it.each(["draft", "bug", "refine"])(
		"checks and captions yolo on a %s session that runs yolo",
		(command) => {
			expect(
				sessionToggles(
					makeSessionInfo({
						commandType: "assist",
						assistArgs: [command],
						yolo: true,
					}),
				).find((t) => t.key === "yolo"),
			).toEqual({ key: "yolo", label: "Yolo", checked: true, caption: "yolo" });
		},
	);

	it("offers no yolo toggle on other sessions, even when they run yolo", () => {
		expect(
			sessionToggles(
				makeSessionInfo({
					commandType: "assist",
					assistArgs: ["review"],
					yolo: true,
				}),
			),
		).toEqual([]);
	});
});

describe("sessionToggles continue", () => {
	it("captions a backlog run only when continue is switched off", () => {
		expect(
			sessionToggles(
				makeSessionInfo({ commandType: "assist", activity: backlogActivity }),
			),
		).toEqual([
			{ key: "autoAdvance", label: "Continue", checked: true },
			{ key: "yolo", label: "Yolo", checked: false },
		]);
		expect(
			sessionToggles(
				makeSessionInfo({
					commandType: "assist",
					activity: backlogActivity,
					autoAdvance: false,
				}),
			),
		).toEqual([
			{
				key: "autoAdvance",
				label: "Continue",
				checked: false,
				caption: "won't continue",
			},
			{ key: "yolo", label: "Yolo", checked: false },
		]);
	});
});

describe("sessionToggles backlog run yolo", () => {
	it("checks and captions yolo on a backlog run that runs yolo", () => {
		expect(
			sessionToggles(
				makeSessionInfo({
					commandType: "assist",
					activity: backlogActivity,
					yolo: true,
				}),
			),
		).toEqual([
			{ key: "autoAdvance", label: "Continue", checked: true },
			{ key: "yolo", label: "Yolo", checked: true, caption: "yolo" },
		]);
	});

	it("leaves yolo unchecked and uncaptioned on a backlog run without yolo", () => {
		expect(
			sessionToggles(
				makeSessionInfo({
					commandType: "assist",
					activity: backlogActivity,
					yolo: false,
				}),
			).find((t) => t.key === "yolo"),
		).toEqual({ key: "yolo", label: "Yolo", checked: false });
	});

	it("offers no yolo toggle in the review phase, even when the run is yolo", () => {
		expect(
			sessionToggles(
				makeSessionInfo({
					commandType: "assist",
					activity: { ...backlogActivity, phase: 3 },
					yolo: true,
				}),
			),
		).toEqual([]);
	});
});

describe("sessionToggles review phase", () => {
	it.each([true, false])(
		"offers no continue toggle in the review phase (autoAdvance %s)",
		(autoAdvance) => {
			expect(
				sessionToggles(
					makeSessionInfo({
						commandType: "assist",
						activity: { ...backlogActivity, phase: 3 },
						autoAdvance,
					}),
				),
			).toEqual([]);
		},
	);
});
