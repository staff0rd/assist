// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { RuleScope } from "../../../../../rules/types";
import { filterRuleScopes } from "./filterRuleScopes";
import { RuleScopeNav } from "./RuleScopeNav";
import { selectFilteredScope } from "./selectFilteredScope";

afterEach(cleanup);

const scopes: RuleScope[] = [
	{
		id: "user-db",
		kind: "user-db",
		name: "User (db)",
		depth: 0,
		rules: [
			{ code: "R1", text: "Commit before testing" },
			{ code: "R2", text: "Keep replies short" },
		],
	},
	{ id: "repo-db", kind: "repo-db", name: "Repo (db)", depth: 0, rules: [] },
	{
		id: "claude-md:",
		kind: "claude-md",
		name: "CLAUDE.md",
		dir: "",
		depth: 0,
		rules: [
			{ code: "R3", title: "Docs", text: "Ask before editing docs" },
			{ code: "R4", text: "Use conventional commits" },
			{ code: "R5", text: "Prefer pnpm" },
		],
	},
];

function renderNav(
	filter: string,
	selectedId = "user-db",
	scopeChars?: Map<string, number>,
) {
	const entries = filterRuleScopes(scopes, filter);
	render(
		<RuleScopeNav
			entries={entries}
			filtering={filter !== ""}
			selectedId={selectFilteredScope(entries, selectedId)?.id}
			scopeChars={scopeChars}
			onSelect={() => {}}
		/>,
	);
}

function scopeButton(name: string) {
	const button = screen.getByText(name).closest<HTMLElement>("[role=button]");
	if (!button) throw new Error(`No scope button for ${name}`);
	return button;
}

function payloadChars(name: string) {
	return scopeButton(name).querySelector("[data-testid=scope-payload-chars]")
		?.textContent;
}

function count(name: string) {
	return scopeButton(name).querySelector("[data-testid=scope-count]")
		?.textContent;
}

describe("RuleScopeNav", () => {
	it("lists every scope with its rule total when unfiltered", () => {
		renderNav("");

		expect(count("User (db)")).toBe("2");
		expect(count("Repo (db)")).toBe("0");
		expect(count("CLAUDE.md")).toBe("3");
	});

	it("hides scopes without a match and shows matches / total", () => {
		renderNav("commit");

		expect(screen.queryByText("Repo (db)")).toBeNull();
		expect(count("User (db)")).toBe("1 / 2");
		expect(count("CLAUDE.md")).toBe("1 / 3");
	});

	it("selects the first remaining scope when the selected one is hidden", () => {
		renderNav("docs");

		expect(screen.queryByText("User (db)")).toBeNull();
		expect(scopeButton("CLAUDE.md").getAttribute("aria-current")).toBe("true");
	});

	it("keeps the selected scope while it still matches", () => {
		renderNav("commit", "claude-md:");

		expect(scopeButton("CLAUDE.md").getAttribute("aria-current")).toBe("true");
		expect(scopeButton("User (db)").getAttribute("aria-current")).toBe("false");
	});

	it("says so when no scope has a matching rule", () => {
		renderNav("zebra");

		expect(screen.getByText("No scope has a matching rule.")).toBeTruthy();
	});

	it("shows each advice.rules scope's chars and marks CLAUDE.md as not in the payload", () => {
		renderNav(
			"",
			"user-db",
			new Map([
				["user-db", 1612],
				["repo-db", 0],
			]),
		);

		expect(payloadChars("User (db)")).toBe("1.6K");
		expect(payloadChars("Repo (db)")).toBe("0");
		expect(payloadChars("CLAUDE.md")).toBe("not in payload");
	});

	it("shows no payload chars until the payload loads", () => {
		renderNav("");

		expect(payloadChars("User (db)")).toBeUndefined();
	});
});
