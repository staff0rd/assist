import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ home: "", body: {} }));

vi.mock("node:os", async (importOriginal) => {
	const actual = (await importOriginal()) as Record<string, unknown>;
	return { ...actual, homedir: () => state.home };
});
vi.mock("../../../../shared/web", () => ({ respondJson: vi.fn() }));
vi.mock("../readJsonBody", () => ({ readJsonBody: async () => state.body }));
vi.mock("./allowExtensionOrigin", () => ({ allowExtensionOrigin: vi.fn() }));
vi.mock("./planGithubSession", () => ({
	planGithubSession: (_body: unknown, baseDir: string) => ({
		ok: true,
		cwd: join(baseDir, "target"),
		prompt: "look at the PR",
	}),
}));
vi.mock("../../shared/requestSession", () => ({
	requestSession: vi.fn(async () => "9"),
}));

import { respondJson } from "../../../../shared/web";
import { requestSession } from "../../shared/requestSession";
import { sessionFromGithub } from "./sessionFromGithub";
import { sessionFromLink } from "./sessionFromLink";

let target: string;

beforeEach(() => {
	vi.clearAllMocks();
	state.home = mkdtempSync(join(tmpdir(), "launch-planned-"));
	target = join(state.home, "target");
	mkdirSync(join(target, ".git"), { recursive: true });
	writeFileSync(
		join(state.home, "assist.yml"),
		`clone:\n  baseDir: ${JSON.stringify(state.home)}\nharness:\n  engine: claude-sdk\n`,
	);
	vi.spyOn(process, "cwd").mockReturnValue(state.home);
	state.body = { url: "https://mail.google.com/mail/#1", repo: "target" };
});

afterEach(() => {
	vi.restoreAllMocks();
	rmSync(state.home, { recursive: true, force: true });
});

const configureTarget = (harness: string) =>
	writeFileSync(join(target, "assist.yml"), `harness:\n${harness}`);

describe.each([
	["link", sessionFromLink],
	["GitHub and Azure DevOps", sessionFromGithub],
])("a Prompt send from the %s button", (_name, send) => {
	const launch = () => send({} as IncomingMessage, {} as ServerResponse);

	it("uses the target repo's harness.engine over the server's", async () => {
		configureTarget("  engine: codex-sdk\n");

		await launch();

		expect(requestSession).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "create",
				cwd: target,
				harness: "codex-sdk",
			}),
		);
	});

	it("prefers the target repo's harness.defaults.prompt", async () => {
		configureTarget(
			"  engine: codex-sdk\n  defaults:\n    prompt:\n      harness: codex\n      model: gpt-test\n",
		);

		await launch();

		expect(requestSession).toHaveBeenCalledWith(
			expect.objectContaining({ harness: "codex", model: "gpt-test" }),
		);
	});

	it("returns an error and starts nothing when the target's harness is invalid", async () => {
		configureTarget("  engine: nope\n");

		await launch();

		expect(requestSession).not.toHaveBeenCalled();
		expect(respondJson).toHaveBeenCalledWith(expect.anything(), 500, {
			error: `Invalid config harness.engine for ${target}`,
		});
	});
});
