import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../shared/loadConfig";
import type * as loadConfigMockModule from "../../test/mocks/loadConfigMock";
import { makeAssistConfig } from "../../test/mothers/makeAssistConfig";
import { findBuiltinDeny, findBuiltinDenyRaw } from "./findBuiltinDeny";

vi.mock("../../shared/loadConfig", async () =>
	(
		await vi.importActual<typeof loadConfigMockModule>(
			"../../test/mocks/loadConfigMock",
		)
	).loadConfigMock(),
);

const mockLoadConfig = vi.mocked(loadConfig);

beforeEach(() => {
	vi.clearAllMocks();
	mockLoadConfig.mockReturnValue(makeAssistConfig());
});

describe("findBuiltinDeny gh pr edit", () => {
	it("denies a leading 'gh pr edit' with a redirect to 'assist prs edit'", () => {
		const decision = findBuiltinDeny(["gh pr edit 89 --body-file body.md"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist prs edit");
	});

	it("denies a bare 'gh pr edit'", () => {
		const decision = findBuiltinDeny(["gh pr edit"]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("denies 'gh pr edit' buried in a compound command part", () => {
		const decision = findBuiltinDeny([
			"cd /repo",
			"gh pr edit 89 --body 'updated'",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist prs edit");
	});

	it("does not deny an unrelated gh command", () => {
		expect(findBuiltinDeny(["gh pr view 89"])).toBeUndefined();
	});

	it("does not ask for an AskUserQuestion confirmation before the redirect", () => {
		const decision = findBuiltinDeny(["gh pr edit 89 --title x"]);
		expect(decision?.permissionDecisionReason).not.toContain("AskUserQuestion");
	});
});

describe("findBuiltinDeny gh pr create", () => {
	it("denies 'gh pr create' with a redirect to 'assist prs raise'", () => {
		const decision = findBuiltinDeny(["gh pr create --title x --body y"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist prs raise");
	});

	it("does not ask for an AskUserQuestion confirmation before the redirect", () => {
		const decision = findBuiltinDeny(["gh pr create --title x --body y"]);
		expect(decision?.permissionDecisionReason).not.toContain("AskUserQuestion");
	});
});

describe("findBuiltinDeny gh issue create", () => {
	it("denies 'gh issue create' with a redirect to 'assist github issue create'", () => {
		const decision = findBuiltinDeny([
			"gh issue create --title x --body y -R acme/widgets",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue create",
		);
	});

	it("denies 'gh issue create' buried in a compound command part", () => {
		const decision = findBuiltinDeny(["cd /repo", "gh issue create --web"]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny an unrelated gh issue command", () => {
		expect(findBuiltinDeny(["gh issue list"])).toBeUndefined();
		expect(findBuiltinDeny(["gh issue view 42"])).toBeUndefined();
	});

	it("does not ask for an AskUserQuestion confirmation before the redirect", () => {
		const decision = findBuiltinDeny(["gh issue create --title x --body y"]);
		expect(decision?.permissionDecisionReason).not.toContain("AskUserQuestion");
	});
});

describe("findBuiltinDeny gh issue comment", () => {
	it("denies 'gh issue comment' with a redirect to 'assist github issue comment'", () => {
		const decision = findBuiltinDeny([
			"gh issue comment 42 --body y -R acme/widgets",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue comment",
		);
	});

	it("denies 'gh issue comment' buried in a compound command part", () => {
		const decision = findBuiltinDeny(["cd /repo", "gh issue comment 42 --web"]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny the assist wrapper that delegates to it", () => {
		expect(
			findBuiltinDeny(["assist github issue comment 42 --body y"]),
		).toBeUndefined();
	});

	it("does not ask for an AskUserQuestion confirmation before the redirect", () => {
		const decision = findBuiltinDeny(["gh issue comment 42 --body y"]);
		expect(decision?.permissionDecisionReason).not.toContain("AskUserQuestion");
	});
});

describe("findBuiltinDeny gh pr comment", () => {
	it("denies the repro with a redirect to 'assist github issue comment'", () => {
		const decision = findBuiltinDenyRaw(
			"gh pr comment 2210 -R acme/widgets --body-file - <<'EOF'\nThanks, fixed.\nEOF",
		);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue comment",
		);
	});

	it("denies it buried in a compound command part", () => {
		const decision = findBuiltinDeny(["cd /repo", "gh pr comment 89 -b hi"]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny the gated assist commands", () => {
		expect(
			findBuiltinDeny(["assist github issue comment 89 --body hi"]),
		).toBeUndefined();
		expect(findBuiltinDeny(["assist prs comment a.ts 3 hi"])).toBeUndefined();
	});
});

describe("findBuiltinDeny gh pr review", () => {
	it.each([
		'gh pr review 89 --comment -b "looks good"',
		'gh pr review 89 --body "x" --comment',
		"gh pr review 89 --body-file review.md --request-changes",
		"gh pr review 89 -F review.md -r",
		"gh pr review 89 --approve",
		"gh pr review 89 -a -R acme/widgets",
		'gh pr review 89 -c -b "x"',
		"gh pr review --body=x --comment",
	])("denies '%s'", (cmd) => {
		const decision = findBuiltinDeny([cmd]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue comment",
		);
	});

	it("denies it in a raw compound command", () => {
		expect(
			findBuiltinDenyRaw('cd /repo && gh pr review 89 -c -b "x"')
				?.permissionDecision,
		).toBe("deny");
	});

	it("does not deny a flag on a later command in a raw compound", () => {
		expect(findBuiltinDenyRaw("gh pr review 89 && git log -c")).toBeUndefined();
	});
});

describe("findBuiltinDeny gh api pull request comment and review writes", () => {
	it.each([
		"gh api -X POST repos/acme/widgets/pulls/89/comments -f body=hi",
		"gh api repos/acme/widgets/pulls/89/reviews -f event=COMMENT -f body=hi",
		"gh api -X POST repos/acme/widgets/pulls/89/comments/123/replies -f body=hi",
		"gh api -X PATCH repos/acme/widgets/pulls/comments/123 --input -",
		"gh api -X DELETE /repos/acme/widgets/pulls/comments/123",
		"gh api -X POST repos/acme/widgets/pulls/89/reviews/5/events -f event=APPROVE",
		"gh api -X PUT repos/acme/widgets/pulls/89/reviews/5 -f body=x",
	])("denies '%s'", (cmd) => {
		const decision = findBuiltinDeny([cmd]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist prs reply");
	});

	it("denies a review mutation through graphql", () => {
		expect(
			findBuiltinDeny([
				`gh api graphql -f query='mutation{addPullRequestReview(input:{pullRequestId:"PR_1",event:APPROVE}){clientMutationId}}'`,
			])?.permissionDecision,
		).toBe("deny");
	});

	it.each([
		"gh pr view 89",
		"gh pr view 89 --comments",
		"gh api repos/acme/widgets/pulls/89/comments",
		"gh api --paginate repos/acme/widgets/pulls/89/reviews --jq '.[].id'",
		"gh api -X GET repos/acme/widgets/pulls/89/comments -f per_page=100",
		"gh api repos/acme/widgets/pulls/comments/123",
	])("allows the read-only '%s'", (cmd) => {
		expect(findBuiltinDeny([cmd])).toBeUndefined();
	});
});

describe("findBuiltinDeny close/reopen with a comment", () => {
	it.each([
		'gh issue close 310 -R acme/widgets --reason completed --comment "done"',
		'gh issue close 310 -c "done"',
		"gh issue close 310 --comment=done",
		'gh issue close 310 -c"done"',
		'gh issue reopen 310 --comment "again"',
		'gh issue reopen 310 -c "again"',
		'gh pr close 89 --comment "superseded"',
		'gh pr close 89 -c "superseded" --delete-branch',
	])("denies '%s' with a redirect to 'assist github issue comment'", (cmd) => {
		const decision = findBuiltinDeny([cmd]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue comment",
		);
		expect(decision?.permissionDecisionReason).toContain("without --comment");
	});

	it("denies it buried in a compound command part", () => {
		const decision = findBuiltinDeny([
			"cd /repo",
			'gh issue close 310 --comment "done"',
		]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("denies it in a raw compound command", () => {
		const decision = findBuiltinDenyRaw(
			'cd /repo && gh pr close 89 -c "done" && echo ok',
		);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it.each([
		"gh issue close 310 -R acme/widgets --reason completed",
		"gh issue reopen 310",
		"gh pr close 89 --delete-branch",
	])("does not deny '%s'", (cmd) => {
		expect(findBuiltinDeny([cmd])).toBeUndefined();
	});

	it("does not deny a comment flag on a later command in a raw compound", () => {
		expect(
			findBuiltinDenyRaw("gh issue close 310 && git log -c"),
		).toBeUndefined();
	});
});

describe("findBuiltinDeny gh issue edit", () => {
	it("denies 'gh issue edit' with a redirect to 'assist github issue edit'", () => {
		const decision = findBuiltinDeny([
			"gh issue edit 42 --body-file body.md -R acme/widgets",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue edit",
		);
	});

	it("denies 'gh issue edit' buried in a compound command part", () => {
		const decision = findBuiltinDeny([
			"cd /repo",
			"gh issue edit 42 --title x",
		]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("denies 'gh issue edit' in a raw command the prefix path can't decompose", () => {
		const decision = findBuiltinDenyRaw(
			"gh issue edit 42 --body-file - <<'EOF'\nbody with `code`\nEOF",
		);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny the assist wrapper that delegates to it", () => {
		expect(findBuiltinDeny(["assist github issue edit 42"])).toBeUndefined();
	});

	it("points assignee removal to 'assist github issue unassign'", () => {
		const decision = findBuiltinDeny([
			"gh issue edit 42 --remove-assignee @me",
		]);
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue unassign",
		);
	});
});

describe("findBuiltinDeny label changes", () => {
	it("points gh issue edit label changes to 'assist github issue label'", () => {
		const decision = findBuiltinDeny(["gh issue edit 42 --add-label bug"]);
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue label",
		);
	});

	it("points gh api label writes to 'assist github issue label'", () => {
		const decision = findBuiltinDeny([
			"gh api -X POST repos/acme/widgets/issues/42/labels -f labels[]=bug",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue label",
		);
	});
});

describe("findBuiltinDeny Blocked by links", () => {
	it.each([
		"gh issue edit 42 --body x",
		'gh api graphql -f query=\'mutation { addBlockedBy(input: {issueId: "I_1", blockingIssueId: "I_2"}) { issue { id } } }\'',
		'gh api graphql -f query=\'mutation { removeBlockedBy(input: {issueId: "I_1", blockingIssueId: "I_2"}) { issue { id } } }\'',
	])("names the Blocked by options when refusing %s", (command) => {
		const decision = findBuiltinDeny([command]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue edit <number> --blocked-by <issue>",
		);
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue edit <number> --remove-blocked-by <issue>",
		);
	});
});

describe("findBuiltinDeny gh api assignee removal", () => {
	it("points assignee removal to 'assist github issue unassign'", () => {
		const decision = findBuiltinDeny([
			"gh api -X DELETE repos/acme/widgets/issues/42/assignees -f assignees[]=me",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue unassign",
		);
	});
});

describe("findBuiltinDeny gh api issue writes", () => {
	it("denies a PATCH of a posted comment with a redirect to the assist command", () => {
		const decision = findBuiltinDeny([
			"gh api -X PATCH repos/acme/widgets/issues/comments/12345 --input -",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue edit-comment",
		);
	});

	it("denies a POST that creates a comment", () => {
		const decision = findBuiltinDeny([
			"gh api -X POST repos/acme/widgets/issues/180/comments -f body=hi",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"assist github issue comment",
		);
	});

	it("denies a raw piped write the prefix path can't decompose", () => {
		const decision = findBuiltinDenyRaw(
			"jq -Rs '{body: .}' new-body.md | gh api -X PATCH repos/acme/widgets/issues/comments/12345 --input -",
		);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny a read of the same endpoint", () => {
		expect(
			findBuiltinDeny(["gh api repos/acme/widgets/issues/comments/12345"]),
		).toBeUndefined();
	});
});

describe("findBuiltinDeny git commit", () => {
	it("denies a leading 'git commit'", () => {
		const decision = findBuiltinDeny(['git commit -m "fix: x"']);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist commit");
	});

	it("denies a bare 'git commit'", () => {
		expect(findBuiltinDeny(["git commit"])?.permissionDecision).toBe("deny");
	});

	it("denies 'git commit' buried in a merged, non-leading part", () => {
		const decision = findBuiltinDeny([
			"cd /repo git commit -q -m $(cat <<'EOF'\nfix: thing\nCo-Authored-By: Claude\nEOF\n)",
		]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist commit");
	});

	it("denies 'git commit' as a plain substring, even of 'git commit-tree'", () => {
		expect(findBuiltinDeny(["git commit-tree abc"])?.permissionDecision).toBe(
			"deny",
		);
	});

	it("denies a merge-concluding 'git commit --no-edit' and points at 'assist commit' with no message", () => {
		const decision = findBuiltinDeny(["git commit --no-edit"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain(
			"To conclude an in-progress merge, run 'assist commit' with no message",
		);
	});

	it("does not deny 'assist commit'", () => {
		expect(findBuiltinDeny(['assist commit "fix: x"'])).toBeUndefined();
	});

	it("does not deny an unrelated git command mentioning commit", () => {
		expect(findBuiltinDeny(["git log --grep commit"])).toBeUndefined();
	});
});

describe("findBuiltinDeny npm run", () => {
	it("denies 'npm run <script>' with a redirect to 'assist run'", () => {
		const decision = findBuiltinDeny(["npm run build"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist run");
		expect(decision?.permissionDecisionReason).toContain("cliHook.blockNpmRun");
	});

	it("denies a bare 'npm run'", () => {
		expect(findBuiltinDeny(["npm run"])?.permissionDecision).toBe("deny");
	});

	it("denies 'npm run' buried in a compound command part", () => {
		const decision = findBuiltinDeny(["cd /repo", "npm run test:unit"]);
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("denies 'npm run' in a raw command the prefix path can't decompose", () => {
		const decision = findBuiltinDenyRaw("cd /repo && npm run build -- --watch");
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny 'npm install', 'npm ci' or 'npm test'", () => {
		expect(findBuiltinDeny(["npm install"])).toBeUndefined();
		expect(findBuiltinDeny(["npm install --save-dev vitest"])).toBeUndefined();
		expect(findBuiltinDeny(["npm ci"])).toBeUndefined();
		expect(findBuiltinDeny(["npm test"])).toBeUndefined();
	});

	it("does not deny 'assist run'", () => {
		expect(findBuiltinDeny(["assist run build"])).toBeUndefined();
	});

	it("still denies when cliHook.blockNpmRun is explicitly true", () => {
		mockLoadConfig.mockReturnValue(
			makeAssistConfig({ cliHook: { blockNpmRun: true } }),
		);
		expect(findBuiltinDeny(["npm run build"])?.permissionDecision).toBe("deny");
		expect(
			findBuiltinDenyRaw("cd /repo && npm run build")?.permissionDecision,
		).toBe("deny");
	});

	it("does not deny when cliHook.blockNpmRun is false", () => {
		mockLoadConfig.mockReturnValue(
			makeAssistConfig({ cliHook: { blockNpmRun: false } }),
		);
		expect(findBuiltinDeny(["npm run build"])).toBeUndefined();
		expect(findBuiltinDeny(["cd /repo", "npm run test:unit"])).toBeUndefined();
		expect(findBuiltinDenyRaw("cd /repo && npm run build")).toBeUndefined();
	});

	it("leaves the other builtin denies unconditional when the toggle is off", () => {
		mockLoadConfig.mockReturnValue(
			makeAssistConfig({ cliHook: { blockNpmRun: false } }),
		);
		expect(
			findBuiltinDeny(['git commit -m "fix: x"'])?.permissionDecision,
		).toBe("deny");
		expect(
			findBuiltinDeny(["gh pr create --title x --body y"])?.permissionDecision,
		).toBe("deny");
	});

	it("does not deny 'npm install', 'npm ci' or 'npm test' with the toggle off", () => {
		mockLoadConfig.mockReturnValue(
			makeAssistConfig({ cliHook: { blockNpmRun: false } }),
		);
		expect(findBuiltinDeny(["npm install"])).toBeUndefined();
		expect(findBuiltinDeny(["npm ci"])).toBeUndefined();
		expect(findBuiltinDeny(["npm test"])).toBeUndefined();
	});
});

describe("findBuiltinDeny branch creation", () => {
	it("denies 'git checkout -b <name>' with a redirect to /branch", () => {
		const decision = findBuiltinDeny(["git checkout -b feature-x"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("/branch");
	});

	it("denies the 'git co -b' alias", () => {
		expect(findBuiltinDeny(["git co -b feature-x"])?.permissionDecision).toBe(
			"deny",
		);
	});

	it("denies 'git checkout -B <name>'", () => {
		expect(
			findBuiltinDeny(["git checkout -B feature-x"])?.permissionDecision,
		).toBe("deny");
	});

	it("denies 'git switch -c <name>' and 'git switch --create <name>'", () => {
		expect(
			findBuiltinDeny(["git switch -c feature-x"])?.permissionDecision,
		).toBe("deny");
		expect(
			findBuiltinDeny(["git switch --create feature-x"])?.permissionDecision,
		).toBe("deny");
	});

	it("denies 'git branch <name>' (bare creation)", () => {
		expect(findBuiltinDeny(["git branch feature-x"])?.permissionDecision).toBe(
			"deny",
		);
	});

	it("denies branch creation buried in a compound part", () => {
		const decision = findBuiltinDeny(["cd /repo", "git checkout -b feature-x"]);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("/branch");
	});

	it("does not deny bare 'git branch' (listing)", () => {
		expect(findBuiltinDeny(["git branch"])).toBeUndefined();
		expect(findBuiltinDeny(["git branch -a"])).toBeUndefined();
		expect(findBuiltinDeny(["git branch --list"])).toBeUndefined();
	});

	it("does not deny branch management flags (delete, rename)", () => {
		expect(findBuiltinDeny(["git branch -d old"])).toBeUndefined();
		expect(findBuiltinDeny(["git branch -m old new"])).toBeUndefined();
	});

	it("does not deny switching to an existing branch", () => {
		expect(findBuiltinDeny(["git checkout main"])).toBeUndefined();
		expect(findBuiltinDeny(["git switch main"])).toBeUndefined();
	});

	it("denies a branch-creation phrase even inside a quoted argument", () => {
		for (const command of [
			'assist backlog draft --name "git checkout -b for a new feature"',
			'echo "explain git switch -c usage"',
			'echo "run git branch feature-x to create it"',
		]) {
			expect(findBuiltinDeny([command])?.permissionDecision, command).toBe(
				"deny",
			);
		}
	});

	it("still denies genuine branch creation after a command boundary", () => {
		expect(
			findBuiltinDeny(["cd /repo && git checkout -b feature-x"])
				?.permissionDecision,
		).toBe("deny");
		expect(
			findBuiltinDeny(["true; git switch -c feature-x"])?.permissionDecision,
		).toBe("deny");
		expect(
			findBuiltinDeny(["ls | git branch feature-x"])?.permissionDecision,
		).toBe("deny");
	});
});

describe("findBuiltinDenyRaw gh pr edit", () => {
	it("denies 'gh pr edit' buried in a raw command the prefix path can't decompose", () => {
		const decision = findBuiltinDenyRaw(
			"gh pr edit 89 --body-file - <<'EOF'\nbody with `code`\nEOF",
		);
		expect(decision?.permissionDecision).toBe("deny");
		expect(decision?.permissionDecisionReason).toContain("assist prs edit");
	});

	it("denies 'gh pr edit' that is not the leading token", () => {
		const decision = findBuiltinDenyRaw("cd /repo && gh pr edit 89 --title x");
		expect(decision?.permissionDecision).toBe("deny");
	});

	it("does not deny an unrelated raw gh command", () => {
		expect(findBuiltinDenyRaw("gh pr view 89")).toBeUndefined();
	});
});
