import { describe, expect, it } from "vitest";
import { formatRuleComment } from "./formatRuleComment";

describe("formatRuleComment", () => {
	it("names a CLAUDE.md rule by code and file", () => {
		expect(
			formatRuleComment({
				rule: { code: "R9", title: "Design system", text: "Use tokens." },
				scope: {
					id: "claude-md:ui/",
					kind: "claude-md",
					name: "ui/CLAUDE.md",
					depth: 1,
					rules: [],
				},
				quote: "Use tokens",
				note: "Mention density",
			}),
		).toBe("Rule R9 in `ui/CLAUDE.md`\n\n> Use tokens\n\nMention density");
	});

	it("names a shared rule with every repo it applies to", () => {
		expect(
			formatRuleComment({
				rule: {
					title: "Testing roles",
					text: "Use the switcher.",
					repos: ["github.com/org/apm-api", "github.com/org/apm-web"],
				},
				scope: {
					id: "shared",
					kind: "shared",
					name: "Chosen repos",
					depth: 0,
					rules: [],
				},
				quote: "Use the switcher.",
				note: "Add apm-admin too",
			}),
		).toBe(
			'Shared rule "Testing roles" in user (db), which applies to github.com/org/apm-api, github.com/org/apm-web. Change it with `assist rules shared`.\n\n> Use the switcher.\n\nAdd apm-admin too',
		);
	});

	it("names an advice.rules entry by title and scope", () => {
		expect(
			formatRuleComment({
				rule: { title: "Links", text: "Give the URL" },
				scope: {
					id: "repo-db",
					kind: "repo-db",
					name: "Repo (db)",
					label: "github.com/org/assist",
					depth: 0,
					rules: [],
				},
				quote: "Links",
				note: "Too strict",
			}).split("\n")[0],
		).toBe('Rule "Links" in advice.rules, Repo (db): github.com/org/assist');
	});
});
