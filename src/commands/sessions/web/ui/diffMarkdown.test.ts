// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../../../backlog/web/ui/components/renderMarkdown";
import { diffMarkdown } from "./diffMarkdown";
import { removedMarkSelector } from "./removedMarkSelector";

function shown(previous: string, current: string) {
	const { segments, count } = diffMarkdown(
		{ content: previous },
		{ content: current },
	);
	const root = document.createElement("div");
	root.innerHTML = segments
		.map((s) => (s.type === "html" ? s.html : `[diagram ${s.change}]`))
		.join("");
	const texts = (selector: string) =>
		Array.from(root.querySelectorAll(selector), (el) => el.textContent?.trim());
	return {
		root,
		count,
		segments,
		inserted: texts("ins[data-change-word]"),
		deleted: texts("del[data-change-word]"),
		added: texts('[data-change="added"]'),
		removed: texts('[data-change="removed"]'),
		reworded: root.querySelectorAll('[data-change="reworded"]').length,
	};
}

const flat = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim();

const longBullet = (reason: string) =>
	`- **Before** — check the tabs.\n- **\`assist browser\`** — pass \`--browser <id>\` on every command, since it otherwise ${reason}. Check each tab first.\n- **Sign in** — ask the user.`;

describe("diffMarkdown", () => {
	it("marks nothing when only the source layout differs", () => {
		const { count, root } = shown(
			"* one\n* two\n\nA line\nwrapped.",
			"- one\n- two\n\nA line wrapped.",
		);
		expect(count).toBe(0);
		expect(root.querySelector("ins, del")).toBeNull();
	});

	it("marks only the changed words of a long bullet", () => {
		const diff = shown(
			longBullet("goes to the agent profile"),
			longBullet("uses the most recent browser"),
		);
		expect(diff.count).toBe(1);
		expect(diff.reworded).toBe(1);
		expect(diff.deleted).toEqual(["goes to", "agent profile"]);
		expect(diff.inserted).toEqual(["uses", "most recent browser"]);
	});

	it("marks new and removed blocks whole, removed ones in their old place", () => {
		const diff = shown(
			"# Top\n\nFirst paragraph.\n\n## Gone heading\n\nLast paragraph.\n\n- keep\n- dropped item",
			"# Top\n\nFirst paragraph.\n\nLast paragraph.\n\nBrand new words.\n\n- keep\n- extra",
		);
		expect(diff.added).toEqual(["Brand new words.", "extra"]);
		expect(diff.removed).toEqual(["Gone heading", "dropped item"]);
		expect(diff.count).toBe(4);
		expect(flat(diff.root.textContent)).toMatch(
			/First paragraph\. Gone heading ?Last paragraph\./,
		);
		expect(
			diff.root.querySelector('ul > li[data-change="removed"]'),
		).not.toBeNull();
	});

	it("marks an item's own words without marking its nested items", () => {
		const diff = shown(
			"- Export the report quickly\n  - nested one\n  - nested two",
			"- Export the report slowly\n  - nested one\n  - nested three\n  - nested two",
		);
		expect(diff.inserted).toEqual(["slowly"]);
		expect(diff.deleted).toEqual(["quickly"]);
		expect(diff.added).toEqual(["nested three"]);
		const nested = diff.root.querySelector<HTMLElement>(
			'[data-change="added"]',
		);
		expect(nested?.style.getPropertyValue("--change-indent")).toBe("3");
	});

	it("keeps the formatting of words on both sides", () => {
		const { root } = shown(
			"Use the **old bold** word and `one` here today",
			"Use the **new bold** word and `two` here today",
		);
		expect(root.querySelector("strong")?.innerHTML).toBe(
			'<del data-change-word="">old</del><ins data-change-word="">new</ins> bold',
		);
		expect(root.querySelector("del > code")?.textContent).toBe("one");
		expect(root.querySelector("ins > code")?.textContent).toBe("two");
	});

	it("puts words removed from the end outside formatting they did not have", () => {
		const { root } = shown(
			"Please read the **important notes** tomorrow",
			"Please read the **important notes**",
		);
		expect(root.querySelector("strong")?.textContent).toBe("important notes");
		expect(root.querySelector("p > del")?.textContent).toBe(" tomorrow");
	});

	it("marks tables, code and diagrams as whole blocks", () => {
		const doc = (n: string) =>
			`\`\`\`ts\nconst a = ${n};\n\`\`\`\n\n| a |\n| - |\n| ${n} |\n\n\`\`\`mermaid\ngraph ${n}\n\`\`\``;
		const { segments, count, root } = shown(doc("1"), doc("2"));
		expect(count).toBe(6);
		expect(root.querySelector("ins, del")).toBeNull();
		expect(segments.filter((s) => s.type === "mermaid")).toMatchObject([
			{ source: "graph 1", change: "removed" },
			{ source: "graph 2", change: "added" },
		]);
	});

	it("marks inside a collapsed section without breaking it", () => {
		const doc = (word: string) =>
			`<details>\n<summary>More about it</summary>\n\nHidden text about ${word}.\n\n</details>`;
		const { root, count } = shown(doc("cats"), doc("dogs"));
		expect(count).toBe(1);
		expect(root.querySelector("details ins")?.textContent).toBe("dogs");
	});

	it.each([
		[
			"rewrites",
			"## A\n\nSome *old* text [link](https://a.b) here.\n\n1. x\n2. y",
			"## A b\n\nSome **new** text [link](https://a.c) here, ok.\n\n1. y\n2. z `q`",
		],
		["everything new", "", "# T\n\n- a\n  - b\n\n> quote\n\ntext"],
		["everything gone", "# T\n\n- a\n\n> quote", "x"],
		[
			"task lists and quotes",
			"- [ ] do it\n- [x] done\n\n> said one thing before",
			"- [x] do it\n\n> said another thing before\n\n---",
		],
	])("leaves exactly the new text once removed marks go: %s", (_, a, b) => {
		const { root } = shown(a, b);
		for (const el of root.querySelectorAll(removedMarkSelector)) el.remove();
		for (const el of root.querySelectorAll("ins[data-change-word]"))
			el.replaceWith(...el.childNodes);
		for (const el of root.querySelectorAll<HTMLElement>("[data-change]")) {
			if (el.tagName === "DIV") el.replaceWith(...el.childNodes);
			else {
				delete el.dataset.change;
				el.removeAttribute("style");
			}
		}
		const expected = document.createElement("div");
		expected.innerHTML = renderMarkdown(b);
		expect(root.innerHTML).toBe(expected.innerHTML);
	});

	it("compares across the divider when only the new text is split", () => {
		const { segments, trailing, count } = diffMarkdown(
			{ content: "Opening words.\n\nClosing words." },
			{ content: "Opening words.\n\n## Criteria", trailing: "Closing words." },
		);
		const html = (part: typeof segments) =>
			part.map((s) => (s.type === "html" ? flat(s.html) : "")).join("");
		expect(count).toBe(1);
		expect(html(segments)).toBe(
			'<p>Opening words.</p> <h2 data-change="added">Criteria</h2>',
		);
		expect(html(trailing)).toBe("<p>Closing words.</p>");
	});

	it("marks only the summary when unchanged text is collapsed", () => {
		const details = (text: string) =>
			`<details>\n<summary>Click to expand</summary>\n\n${text}\n\n</details>`;
		const code = "```\nlog line\n```";
		const diff = shown(
			`Gone sentence entirely.\n\n${code}\n\nLast paragraph.`,
			`${details(code)}\n\nLast paragraph.`,
		);
		expect(diff.added).toEqual(["Click to expand"]);
		expect(diff.removed).toEqual(["Gone sentence entirely."]);
		expect(diff.root.querySelector("details [data-change=removed]")).toBeNull();

		const brandNew = shown("Text.", `Text.\n\n${details("Unseen words.")}`);
		expect(brandNew.count).toBe(1);
	});
});
