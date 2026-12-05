import { describe, expect, it } from "vitest";
import { docsPageSchema } from "./docsPageSchema";

const screenshot = {
	file: "sessions-dashboard.png",
	alt: "The sessions dashboard",
	route: "/sessions",
	viewport: { width: 1280, height: 800 },
	theme: "dark",
	waitFor: "[data-testid=session-card]",
};

const validPage = {
	id: "getting-started",
	title: "Getting started",
	group: "Getting started",
	order: 0,
	covers: ["cli:update"],
	screenshots: [screenshot],
};

function withScreenshot(extra: Record<string, unknown>) {
	return { ...validPage, screenshots: [{ ...screenshot, ...extra }] };
}

describe("docsPageSchema", () => {
	it("accepts a valid page, with or without screenshots", () => {
		expect(docsPageSchema.safeParse(validPage).success).toBe(true);
		const { screenshots: _screenshots, ...withoutScreenshots } = validPage;
		expect(docsPageSchema.safeParse(withoutScreenshots).success).toBe(true);
	});

	it("accepts only an index splash page without group, order or covers", () => {
		const landing = {
			id: "index",
			title: "assist",
			template: "splash",
			hero: { tagline: "Run agents" },
		};
		expect(docsPageSchema.safeParse(landing).data).toMatchObject({
			covers: [],
		});
		expect(docsPageSchema.safeParse({ ...landing, id: "home" }).success).toBe(
			false,
		);
		const { hero: _hero, ...withoutHero } = landing;
		expect(docsPageSchema.safeParse(withoutHero).success).toBe(false);
		const { group: _group, ...withoutGroup } = validPage;
		expect(docsPageSchema.safeParse(withoutGroup).success).toBe(false);
	});

	it("crops to one selector or the box around two or more", () => {
		const parses = (crop: unknown) =>
			docsPageSchema.safeParse(withScreenshot({ crop })).success;
		expect(parses("#plan")).toBe(true);
		expect(parses(["#activity", "#comments"])).toBe(true);
		expect(parses(["#activity"])).toBe(false);
	});

	it("takes exactly one of a route or a github.com url", () => {
		const parses = (extra: Record<string, unknown>) =>
			docsPageSchema.safeParse(withScreenshot(extra)).success;
		const url = "https://github.com/staff0rd/sandbox/pull/12";
		expect(parses({ route: undefined, url })).toBe(true);
		expect(parses({ url })).toBe(false);
		expect(parses({ route: undefined })).toBe(false);
		expect(parses({ route: undefined, url: "https://example.com/" })).toBe(
			false,
		);
	});

	it("takes a docs page target, with edits only on it", () => {
		const parses = (extra: Record<string, unknown>) =>
			docsPageSchema.safeParse(withScreenshot(extra)).success;
		const docsEdits = [{ find: "old", replace: "new" }];
		expect(parses({ route: undefined, docsPage: "news" })).toBe(true);
		expect(parses({ route: undefined, docsPage: "news", docsEdits })).toBe(
			true,
		);
		expect(parses({ docsPage: "news" })).toBe(false);
		expect(parses({ docsEdits })).toBe(false);
		expect(parses({ route: undefined, docsPage: "News" })).toBe(false);
	});

	it("takes an extension page target with an optional query", () => {
		const parses = (extra: Record<string, unknown>) =>
			docsPageSchema.safeParse(withScreenshot(extra)).success;
		const extensionPage = "grant.html?domain=example.com&id=capture";
		expect(parses({ route: undefined, extensionPage })).toBe(true);
		expect(parses({ route: undefined, extensionPage: "options.html" })).toBe(
			true,
		);
		expect(parses({ extensionPage })).toBe(false);
		expect(parses({ route: undefined, extensionPage: "../grant.html" })).toBe(
			false,
		);
		expect(parses({ route: undefined, extensionPage, phone: true })).toBe(
			false,
		);
	});

	it("takes phone as true or saved node names, and only on a route capture", () => {
		const parses = (extra: Record<string, unknown>) =>
			docsPageSchema.safeParse(withScreenshot(extra)).success;
		const url = "https://github.com/staff0rd/sandbox/pull/12";
		expect(parses({ phone: true })).toBe(true);
		expect(parses({ phone: { nodes: [] } })).toBe(true);
		expect(parses({ phone: { nodes: ["mac", "linux-box"] } })).toBe(true);
		expect(parses({ phone: { nodes: ["Mac Book"] } })).toBe(false);
		expect(parses({ phone: { nodes: [], zoom: 2 } })).toBe(false);
		expect(parses({ phone: false })).toBe(false);
		expect(parses({ phone: "yes" })).toBe(false);
		expect(parses({ phone: true, route: undefined, url })).toBe(false);
	});

	it("rejects an unknown top-level key", () => {
		expect(
			docsPageSchema.safeParse({ ...validPage, summary: "extra" }).success,
		).toBe(false);
	});

	it("rejects an unknown key on a screenshot", () => {
		expect(docsPageSchema.safeParse(withScreenshot({ zoom: 2 })).success).toBe(
			false,
		);
	});

	it.each([
		[[{ assist: ["backlog", "list"] }, { run: "dev" }], true],
		[[{ assist: [] }], false],
		[[{ run: "dev", assist: ["x"] }], false],
		[[{ click: "#add" }], false],
		[
			[
				{
					session: {
						repo: "api",
						prompt: "Add pagination",
						title: "Paginate",
						status: "waiting",
						reply: ["Done."],
					},
				},
			],
			true,
		],
		[[{ session: { repo: "elsewhere", prompt: "x" } }], false],
		[[{ session: { repo: "api", prompt: "x", status: "error" } }], false],
		[
			[
				{
					transcript: {
						repo: "sandbox",
						prompt: "Fix the build",
						title: "Fix build",
						reply: ["Fixed."],
						ageMinutes: 90,
					},
				},
			],
			true,
		],
		[[{ transcript: { repo: "sandbox", prompt: "x", ageMinutes: -1 } }], false],
		[[{ transcript: { repo: "sandbox", prompt: "x", status: "done" } }], false],
	])("validates setup steps %j", (setup, valid) => {
		expect(docsPageSchema.safeParse(withScreenshot({ setup })).success).toBe(
			valid,
		);
	});

	it.each([
		[[{ click: "text=Dark mode toggle" }, { press: "Escape" }], true],
		[[{ down: "Shift" }, { hover: "text=Approve" }], true],
		[[{ hover: "#add" }], true],
		[[{ scroll: "#add" }], false],
		[[{ click: "#add", press: "Enter" }], false],
	])("validates actions %j", (actions, valid) => {
		expect(
			docsPageSchema.safeParse(withScreenshot({ scene: "dashboard", actions }))
				.success,
		).toBe(valid);
	});

	it("rejects a nav group that is not declared", () => {
		expect(
			docsPageSchema.safeParse({ ...validPage, group: "Misc" }).success,
		).toBe(false);
	});

	it("requires covers", () => {
		const { covers: _covers, ...withoutCovers } = validPage;
		expect(docsPageSchema.safeParse(withoutCovers).success).toBe(false);
	});

	it("rejects a non-kebab id and a non-png screenshot file", () => {
		expect(
			docsPageSchema.safeParse({ ...validPage, id: "Getting Started" }).success,
		).toBe(false);
		expect(
			docsPageSchema.safeParse(withScreenshot({ file: "shot.jpg" })).success,
		).toBe(false);
	});
});
