import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeBacklogItem } from "../../../test/mothers/makeBacklogItem";
import type { PlanPhase } from "../types";
import { printPlan } from "./printPlan";

const phases: PlanPhase[] = [
	{ name: "First", tasks: [{ task: "do a" }] },
	{ name: "Second", tasks: [{ task: "do b" }] },
];

describe("printPlan", () => {
	let logSpy: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
	});

	afterEach(() => {
		logSpy.mockRestore();
	});

	const output = () =>
		logSpy.mock.calls.map((c: unknown[]) => String(c[0])).join("\n");

	it("prints no session section when a phase has no sessions", () => {
		printPlan(makeBacklogItem({ plan: phases }));

		const out = output();
		expect(out).not.toContain("Sessions:");
	});

	it("prints machine, user, and session id under the phase that ran", () => {
		printPlan(
			makeBacklogItem({
				plan: phases,
				phaseSessions: [
					{
						phaseIdx: 0,
						claudeSessionId: "sess-a",
						hostname: "host-1",
						osUser: "alice",
					},
					{
						phaseIdx: 0,
						claudeSessionId: "sess-b",
						hostname: "host-2",
						osUser: "bob",
					},
				],
			}),
		);

		const out = output();
		expect(out).toContain("Sessions:");
		expect(out).toContain("host-1 / alice / sess-a");
		expect(out).toContain("host-2 / bob / sess-b");
	});

	it("renders sessions for the auto-appended review phase beyond the plan", () => {
		printPlan(
			makeBacklogItem({
				plan: phases,
				phaseSessions: [
					{
						phaseIdx: 2,
						claudeSessionId: "sess-review",
						hostname: "host-r",
						osUser: "carol",
					},
				],
			}),
		);

		const out = output();
		expect(out).toContain("Phase 3: Review");
		expect(out).toContain("host-r / carol / sess-review");
	});

	it("prints one Review phase when the stored plan already ends with one", () => {
		const authoredReview: PlanPhase[] = [
			{ name: "Fix", tasks: [{ task: "patch it" }] },
			{ name: "Review", tasks: [{ task: "check it" }] },
		];

		printPlan(
			makeBacklogItem({
				plan: authoredReview,
				phaseSessions: [
					{
						phaseIdx: 2,
						claudeSessionId: "sess-review",
						hostname: "host-r",
						osUser: "carol",
					},
				],
			}),
		);

		const out = output();
		expect(out).toContain("Phase 2: Review");
		expect(out).not.toContain("Phase 3: Review");
		expect(out).toContain("host-r / carol / sess-review");
	});

	it("scopes sessions to their own phase", () => {
		printPlan(
			makeBacklogItem({
				plan: phases,
				phaseSessions: [
					{
						phaseIdx: 1,
						claudeSessionId: "sess-second",
						hostname: "host-1",
						osUser: "alice",
					},
				],
			}),
		);

		const lines = logSpy.mock.calls.map((c: unknown[]) => String(c[0]));
		const firstIdx = lines.findIndex((l: string) => l.includes("First"));
		const secondIdx = lines.findIndex((l: string) => l.includes("Second"));
		const sessionIdx = lines.findIndex((l: string) =>
			l.includes("sess-second"),
		);

		expect(sessionIdx).toBeGreaterThan(secondIdx);
		expect(sessionIdx).toBeGreaterThan(firstIdx);
	});

	it("prints only the authored phase for a Refresh docs item", () => {
		printPlan(
			makeBacklogItem({
				plan: [{ name: "Refresh docs", tasks: [{ task: "update" }] }],
				links: [{ type: "docs-refresh", targetId: 7 }],
				phaseSessions: [
					{
						phaseIdx: 1,
						claudeSessionId: "sess-review",
						hostname: "host-r",
						osUser: "carol",
					},
				],
			}),
		);

		const out = output();
		expect(out).toContain("Phase 1: Refresh docs");
		expect(out).not.toContain("Review");
		expect(out).not.toContain("sess-review");
	});
});
