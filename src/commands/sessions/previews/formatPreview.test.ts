import { describe, expect, it } from "vitest";
import { formatPreview } from "./formatPreview";

describe("formatPreview", () => {
	it("lists a question form's options", () => {
		const body = JSON.stringify({
			questions: [
				{
					question: "Which?",
					context: "Why",
					header: "Pick",
					multiSelect: true,
					options: [
						{ label: "A", description: "first" },
						{ label: "B", description: "" },
					],
				},
			],
		});
		expect(
			formatPreview({
				requestId: "r",
				title: "Asking",
				body,
				prNumber: null,
				kind: "question",
			}),
		).toEqual([
			"Kind: question",
			"Title: Asking",
			"Id: r",
			"",
			"1. [Pick] Which? (choose any)",
			"   Why",
			"   - A: first",
			"   - B",
		]);
	});

	it("numbers a manual check's steps", () => {
		const body = JSON.stringify({
			title: "T",
			steps: ["Open it"],
			changed: "X",
		});
		expect(
			formatPreview({
				requestId: "r",
				title: "T",
				body,
				prNumber: null,
				kind: "check",
			}),
		).toEqual([
			"Kind: check",
			"Title: T",
			"Id: r",
			"",
			"Changed: X",
			"1. Open it",
		]);
	});

	it("prints the script a browser request asks to run", () => {
		const body = JSON.stringify({
			prompt: "p",
			wants: "run a script on x.com",
			browser: "agent",
			allowIn: "pane",
			script: "return 1",
		});
		expect(
			formatPreview({
				requestId: "r",
				title: "T",
				body,
				prNumber: null,
				kind: "browser-request",
			}),
		).toEqual([
			"Kind: browser-request",
			"Title: T",
			"Id: r",
			"",
			"Browser: agent",
			"",
			"return 1",
		]);
	});

	it("prints other bodies as-is", () => {
		expect(
			formatPreview({ requestId: "r", title: "T", body: "md", prNumber: null }),
		).toEqual(["Kind: pr", "Title: T", "Id: r", "", "md"]);
	});

	it("names a new session's type, repo and branch", () => {
		expect(
			formatPreview({
				requestId: "r",
				title: "New session",
				body: "/verify",
				prNumber: null,
				kind: "new-session",
				newSession: {
					type: "prompt",
					repo: "target",
					branch: { name: "feat/x", start: "held" },
				},
			}),
		).toEqual([
			"Kind: new-session",
			"Title: New session in target",
			"Id: r",
			"Session type: prompt",
			"Branch: feat/x (held)",
			"",
			"/verify",
		]);
	});
});
