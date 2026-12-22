// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RuleScope } from "../../../../../rules/types";
import { createDesignTheme } from "../../designSystem/createDesignTheme";
import { RuleGroups } from "./RuleGroups";
import { RulesHeader } from "./RulesHeader";
import { useRuleFilter } from "./useRuleFilter";

afterEach(cleanup);

const scopes: RuleScope[] = [
	{
		id: "shared",
		kind: "shared",
		name: "Chosen repos",
		depth: 0,
		rules: [
			{
				title: "Testing roles",
				text: "Use the switcher.",
				repos: ["github.com/org/apm-api", "github.com/org/apm-web"],
			},
		],
	},
	{ id: "repo-db", kind: "repo-db", name: "Repo (db)", depth: 0, rules: [] },
	{
		id: "user-db",
		kind: "user-db",
		name: "User (db)",
		depth: 0,
		rules: [
			{ title: "Links", text: "Give the URL." },
			{ title: "Local times", text: "Never UTC." },
		],
	},
];

function Page({ cwd }: { cwd: string }) {
	const ruleFilter = useRuleFilter(scopes, cwd);
	return (
		<ThemeProvider theme={createDesignTheme("dark")}>
			<RulesHeader cwd={cwd} ruleFilter={ruleFilter} />
			<RuleGroups
				ruleFilter={ruleFilter}
				actions={{
					scopes,
					changes: [],
					onPropose: vi.fn(),
					comments: { cwd, sent: null, clearSent: () => {} },
				}}
			/>
		</ThemeProvider>
	);
}

const click = (name: string) =>
	fireEvent.click(screen.getByRole("button", { name }));
const filterBy = (value: string) =>
	fireEvent.change(screen.getByLabelText("Filter rules"), {
		target: { value },
	});
const group = (name: string) => within(screen.getByRole("region", { name }));
const shows = (text: string) => document.body.textContent?.includes(text);

describe("RuleGroups", () => {
	it("shows only groups with rules, each with its reach and count", () => {
		render(<Page cwd="/repo" />);

		expect(screen.queryByRole("region", { name: "Repo (db)" })).toBeNull();
		const users = group("User (db)");
		expect(users.getByText("every repo, every node")).toBeTruthy();
		expect(users.getByTestId("group-count").textContent).toBe("2");
	});

	it("lists every repo on a shared rule and offers no move or delete there", () => {
		render(<Page cwd="/repo" />);

		const chosen = group("Chosen repos");
		expect(chosen.getByText("apm-api")).toBeTruthy();
		expect(chosen.getByTitle("github.com/org/apm-web")).toBeTruthy();
		expect(chosen.queryByRole("button", { name: /Move|Delete/ })).toBeNull();
		expect(screen.getByRole("button", { name: "Move Links" })).toBeTruthy();
	});

	it("folds one rule to its title and one group to its header", () => {
		render(<Page cwd="/repo" />);

		click("Collapse Links");
		expect(shows("Links")).toBe(true);
		expect(shows("Give the URL.")).toBe(false);
		expect(shows("Never UTC.")).toBe(true);

		click("Collapse User (db)");
		expect(shows("Local times")).toBe(false);
		expect(shows("Use the switcher.")).toBe(true);

		click("Expand User (db)");
		expect(shows("Give the URL.")).toBe(false);
		expect(shows("Never UTC.")).toBe(true);
	});

	it("folds and unfolds every group and rule at once", () => {
		render(<Page cwd="/repo" />);

		click("Collapse all");
		expect(shows("Links")).toBe(false);
		click("Expand User (db)");
		expect(shows("Links")).toBe(true);
		expect(shows("Give the URL.")).toBe(false);

		click("Expand all");
		expect(shows("Give the URL.")).toBe(true);
		expect(shows("Use the switcher.")).toBe(true);
	});

	it("opens matches inside collapsed groups, then restores the folds", () => {
		render(<Page cwd="/repo" />);
		click("Collapse all");

		filterBy("utc");
		expect(shows("Local times")).toBe(true);
		expect(group("User (db)").getByTestId("group-count").textContent).toBe(
			"1 / 2",
		);
		expect(screen.queryByRole("region", { name: "Chosen repos" })).toBeNull();

		filterBy("");
		expect(shows("Local times")).toBe(false);
	});

	it("keeps each repo's folds apart", () => {
		const { rerender } = render(<Page cwd="/repo" />);
		click("Collapse all");

		rerender(<Page cwd="/other" />);
		expect(shows("Give the URL.")).toBe(true);
	});
});
