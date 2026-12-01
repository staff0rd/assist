import path from "node:path";
import { describe, expect, it } from "vitest";
import { planRestructure } from "../planRestructure";
import type { PlannerEdge, PlannerInput } from "./types";

const ROOT = "/r";

const native = (file: string) => path.resolve(file);
const posix = (file: string) =>
	`/${path.relative(path.resolve("/"), file).split(path.sep).join("/")}`;

function toNative(plannerInput: PlannerInput): PlannerInput {
	return {
		...plannerInput,
		scopeRoot: native(plannerInput.scopeRoot),
		files: plannerInput.files.map(native),
		edges: plannerInput.edges.map((e) => ({
			source: native(e.source),
			target: native(e.target),
		})),
		fixedFiles: plannerInput.fixedFiles?.map(native),
	};
}

function input(
	edges: [string, string][],
	extraFiles: string[] = [],
): PlannerInput {
	const plannerEdges = edges.map(([source, target]) => ({ source, target }));
	const files = new Set(extraFiles);
	for (const { source, target } of plannerEdges)
		for (const f of [source, target])
			if (f.startsWith(`${ROOT}/`)) files.add(f);
	return toNative({ scopeRoot: ROOT, files: [...files], edges: plannerEdges });
}

function targetOf(
	plan: ReturnType<typeof planRestructure>,
	file: string,
): string {
	return posix(plan.targets.get(native(file)) as string);
}

function seededRandom(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state * 1103515245 + 12345) % 2147483648;
		return state / 2147483648;
	};
}

function shuffle<T>(items: T[], random: () => number): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function randomInput(seed: number, pinnedModules: string[] = []): PlannerInput {
	const random = seededRandom(seed);
	const dirs = ["", "x/", "x/y/", "z/"];
	const files = Array.from({ length: 40 }, (_, i) => {
		const dir = dirs[Math.floor(random() * dirs.length)];
		return `${ROOT}/${dir}m${i}${i % 7 === 0 ? ".test" : ""}.ts`;
	});
	const edges: PlannerEdge[] = [];
	for (let i = 0; i < 80; i++) {
		const source = files[Math.floor(random() * files.length)];
		const target = files[Math.floor(random() * files.length)];
		edges.push({ source, target });
	}
	edges.push({ source: "/outside/o.ts", target: files[3] });
	const fixed = `${ROOT}/x/registerFixed.ts`;
	edges.push(
		{ source: fixed, target: files[5] },
		{ source: fixed, target: files[9] },
	);
	return toNative({
		scopeRoot: ROOT,
		files,
		edges,
		pinnedModules,
		fixedFiles: [fixed],
	});
}

function applyMoves(
	plannerInput: PlannerInput,
	plan: ReturnType<typeof planRestructure>,
): PlannerInput {
	const moved = (f: string) => plan.targets.get(f) ?? f;
	return {
		...plannerInput,
		files: plannerInput.files.map(moved),
		edges: plannerInput.edges.map((e) => ({
			source: moved(e.source),
			target: moved(e.target),
		})),
	};
}

describe("planRestructure", () => {
	describe("when a file has a single importer", () => {
		it("should nest it in a folder named after the importer", () => {
			const plan = planRestructure(
				input([
					["/r/a.ts", "/r/b.ts"],
					["/r/b.ts", "/r/c.ts"],
				]),
			);

			expect(targetOf(plan, "/r/a.ts")).toBe("/r/a.ts");
			expect(targetOf(plan, "/r/b.ts")).toBe("/r/a/b.ts");
			expect(targetOf(plan, "/r/c.ts")).toBe("/r/a/b/c.ts");
		});
	});

	describe("when a file has several importers", () => {
		it("should place it directly in their lowest common folder", () => {
			const plan = planRestructure(
				input([
					["/r/a.ts", "/r/b.ts"],
					["/r/a.ts", "/r/c.ts"],
					["/r/b.ts", "/r/d.ts"],
					["/r/c.ts", "/r/d.ts"],
				]),
			);

			expect(targetOf(plan, "/r/d.ts")).toBe("/r/a/d.ts");
		});

		it("should place a file shared by two roots at the scope root", () => {
			const plan = planRestructure(
				input([
					["/r/x.ts", "/r/deep/s.ts"],
					["/r/y.ts", "/r/deep/s.ts"],
				]),
			);

			expect(targetOf(plan, "/r/deep/s.ts")).toBe("/r/s.ts");
		});

		it("should keep a file shared within one importer's subtree inside it", () => {
			const plan = planRestructure(
				input([
					["/r/a.ts", "/r/b.ts"],
					["/r/a.ts", "/r/s.ts"],
					["/r/b.ts", "/r/s.ts"],
				]),
			);

			expect(targetOf(plan, "/r/s.ts")).toBe("/r/a/s.ts");
		});
	});

	describe("when files import each other in a cycle", () => {
		it("should place the cycle members together as siblings", () => {
			const plan = planRestructure(
				input([
					["/r/a.ts", "/r/b.ts"],
					["/r/b.ts", "/r/c.ts"],
					["/r/c.ts", "/r/b.ts"],
				]),
			);

			expect(targetOf(plan, "/r/b.ts")).toBe("/r/a/b.ts");
			expect(targetOf(plan, "/r/c.ts")).toBe("/r/a/c.ts");
		});
	});

	describe("when a file is imported from outside the scope", () => {
		it("should keep it at the scope root", () => {
			const plan = planRestructure(
				input([
					["/outside/o.ts", "/r/nested/b.ts"],
					["/r/a.ts", "/r/nested/b.ts"],
				]),
			);

			expect(targetOf(plan, "/r/nested/b.ts")).toBe("/r/b.ts");
		});
	});

	describe("when a test file imports its subject", () => {
		it("should place the test and its test-only helpers next to the subject", () => {
			const plan = planRestructure(
				input([
					["/r/a.ts", "/r/b.ts"],
					["/r/b.test.ts", "/r/b.ts"],
					["/r/b.test.ts", "/r/fixture.ts"],
				]),
			);

			expect(targetOf(plan, "/r/b.test.ts")).toBe("/r/a/b.test.ts");
			expect(targetOf(plan, "/r/fixture.ts")).toBe("/r/a/fixture.ts");
		});

		it("should not count the test as an importer", () => {
			const plan = planRestructure(
				input([
					["/r/a.ts", "/r/b.ts"],
					["/r/other.test.ts", "/r/b.ts"],
					["/r/other.test.ts", "/r/other.ts"],
				]),
			);

			expect(targetOf(plan, "/r/b.ts")).toBe("/r/a/b.ts");
			expect(targetOf(plan, "/r/other.test.ts")).toBe("/r/other.test.ts");
		});
	});

	describe("when two files would share a basename in one folder", () => {
		it("should report a collision error", () => {
			const plan = planRestructure(
				input([], ["/r/x/types.ts", "/r/y/types.ts"]),
			);

			expect(plan.errors).toEqual([
				`Basename collision in ./: ${path.join("x", "types.ts")}, ${path.join("y", "types.ts")}`,
			]);
		});
	});

	describe("when a module is imported by a fixed file", () => {
		const fixed = (edges: [string, string][], pinnedModules: string[] = []) =>
			planRestructure({
				...input(edges),
				files: input(edges).files.filter(
					(f) => f !== native("/r/cmd/registerCmd.ts"),
				),
				fixedFiles: [native("/r/cmd/registerCmd.ts")],
				pinnedModules,
			});

		it("should place it beside the fixed file with its subtree beneath it", () => {
			const plan = fixed([
				["/r/cmd/registerCmd.ts", "/r/elsewhere/add.ts"],
				["/r/elsewhere/add.ts", "/r/helper.ts"],
			]);
			expect(targetOf(plan, "/r/elsewhere/add.ts")).toBe("/r/cmd/add.ts");
			expect(targetOf(plan, "/r/helper.ts")).toBe("/r/cmd/add/helper.ts");
			expect(plan.targets.has(native("/r/cmd/registerCmd.ts"))).toBe(false);
		});

		it("should place a file it shares with an in-scope importer at their common folder", () => {
			const plan = fixed([
				["/r/cmd/registerCmd.ts", "/r/s.ts"],
				["/r/other.ts", "/r/s.ts"],
			]);
			expect(targetOf(plan, "/r/s.ts")).toBe("/r/s.ts");
		});

		it("should lift a pinned module into the fixed-anchored module's folder", () => {
			const plan = fixed(
				[
					["/r/cmd/registerCmd.ts", "/r/add.ts"],
					["/r/add.ts", "/r/b.ts"],
					["/r/b.ts", "/r/c.ts"],
				],
				["c"],
			);
			expect(targetOf(plan, "/r/c.ts")).toBe("/r/cmd/add/c.ts");
		});
	});

	describe("when a module is pinned", () => {
		const chain: [string, string][] = [
			["/r/a.ts", "/r/b.ts"],
			["/r/b.ts", "/r/c.ts"],
			["/r/c.ts", "/r/d.ts"],
			["/r/d.ts", "/r/e.ts"],
			["/r/c.test.ts", "/r/c.ts"],
		];

		it("should lift it into its root's folder with its subtree beneath it", () => {
			const plan = planRestructure({
				...input(chain),
				pinnedModules: ["c"],
			});

			expect(targetOf(plan, "/r/b.ts")).toBe("/r/a/b.ts");
			expect(targetOf(plan, "/r/c.ts")).toBe("/r/a/c.ts");
			expect(targetOf(plan, "/r/c.test.ts")).toBe("/r/a/c.test.ts");
			expect(targetOf(plan, "/r/d.ts")).toBe("/r/a/c/d.ts");
		});

		it("should lift a nested pin into the nearest pinned module's folder", () => {
			const plan = planRestructure({
				...input([...chain, ["/r/e.ts", "/r/f.ts"]]),
				pinnedModules: ["c", "e"],
			});

			expect(targetOf(plan, "/r/e.ts")).toBe("/r/a/c/e.ts");
			expect(targetOf(plan, "/r/f.ts")).toBe("/r/a/c/e/f.ts");
		});

		it("should pin by module name wherever the file currently sits", () => {
			const plan = planRestructure({
				...input(chain.map(([s, t]) => [s, t.replace("/r/c.ts", "/r/x/c.ts")])),
				pinnedModules: ["c"],
			});

			const moves = plan.moves.map((m) => ({
				...m,
				from: posix(m.from),
				to: posix(m.to),
			}));
			expect(moves).toContainEqual({
				from: "/r/x/c.ts",
				to: "/r/a/c.ts",
				reason: "pinned; imported only by b.ts",
			});
		});

		it("should keep a file shared by the pin and its importer in their common folder", () => {
			const plan = planRestructure({
				...input([...chain, ["/r/b.ts", "/r/s.ts"], ["/r/d.ts", "/r/s.ts"]]),
				pinnedModules: ["c"],
			});

			expect(targetOf(plan, "/r/s.ts")).toBe("/r/a/s.ts");
		});
	});

	describe.each([
		{ pins: "no pins", pinnedModules: [] },
		{ pins: "pins", pinnedModules: ["m5", "m12", "m20", "m33"] },
	])("with $pins", ({ pinnedModules }) => {
		describe("when the input order is shuffled", () => {
			it("should produce an identical plan", () => {
				for (const seed of [1, 2, 3]) {
					const original = randomInput(seed, pinnedModules);
					const random = seededRandom(seed + 100);
					const shuffled: PlannerInput = {
						...original,
						files: shuffle(original.files, random),
						edges: shuffle(original.edges, random),
						pinnedModules: shuffle(pinnedModules, random),
					};

					const a = planRestructure(original);
					const b = planRestructure(shuffled);

					expect([...b.targets]).toEqual([...a.targets]);
					expect(b.moves).toEqual(a.moves);
					expect(b.errors).toEqual(a.errors);
				}
			});
		});

		describe("when re-planning after applying the moves", () => {
			it("should yield zero moves", () => {
				for (const seed of [1, 2, 3, 4, 5]) {
					const original = randomInput(seed, pinnedModules);
					const first = planRestructure(original);
					expect(first.moves.length).toBeGreaterThan(0);

					const second = planRestructure(applyMoves(original, first));

					expect(second.moves).toEqual([]);
				}
			});
		});
	});
});
