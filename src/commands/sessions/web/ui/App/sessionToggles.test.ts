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
		expect(
			sessionToggles(makeSessionInfo({ commandType: "claude" })).map(
				(t) => t.key,
			),
		).toEqual(["yolo"]);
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

	it("offers a yolo toggle on a plain prompt session", () => {
		expect(sessionToggles(makeSessionInfo({ commandType: "claude" }))).toEqual([
			{ key: "yolo", label: "Yolo", checked: false },
		]);
		expect(
			sessionToggles(makeSessionInfo({ commandType: "claude", yolo: true })),
		).toEqual([{ key: "yolo", label: "Yolo", checked: true, caption: "yolo" }]);
	});

	it("offers no yolo toggle on design or slash-command prompt sessions", () => {
		expect(
			sessionToggles(
				makeSessionInfo({ commandType: "claude", design: true, yolo: true }),
			),
		).toEqual([]);
		expect(
			sessionToggles(
				makeSessionInfo({ commandType: "claude", promptType: "review" }),
			),
		).toEqual([]);
	});

	it.each(["update", "review", "run"])(
		"offers no yolo toggle on an assist %s session",
		(command) => {
			expect(
				sessionToggles(
					makeSessionInfo({
						commandType: "assist",
						assistArgs: [command],
						yolo: true,
					}),
				),
			).toEqual([]);
		},
	);

	it("offers no yolo toggle on a run session", () => {
		expect(
			sessionToggles(makeSessionInfo({ commandType: "run", yolo: true })),
		).toEqual([]);
	});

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

	it.each([true, false])(
		"offers a yolo toggle in the review phase reflecting the setting (yolo %s)",
		(yolo) => {
			expect(
				sessionToggles(
					makeSessionInfo({
						commandType: "assist",
						activity: { ...backlogActivity, phase: 3 },
						yolo,
					}),
				),
			).toEqual([
				{
					key: "yolo",
					label: "Yolo",
					checked: yolo,
					...(yolo ? { caption: "yolo" } : {}),
				},
			]);
		},
	);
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
				).map((t) => t.key),
			).toEqual(["yolo"]);
		},
	);
});
