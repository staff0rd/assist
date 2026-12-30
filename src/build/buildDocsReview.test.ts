import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import {
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildDocsReview } from "./buildDocsReview";

const docsModules = join(process.cwd(), "docs/node_modules");

const committed = `---
title: Goal
---

Kept <b>raw</b> text.

<div class="note">Raw block</div>

The quick brown fox jumps over the lazy dog today.

This paragraph is going away entirely.

## Steps

- One
- Two
`;
const current = committed
	.replace("lazy dog", "sleepy dog")
	.replace("This paragraph is going away entirely.\n\n", "")
	.concat("\n## Extra\n\nWholly new closing words.\n");

const files: Record<string, string> = {
	".gitignore": "node_modules\n.astro\ndist\n",
	"docs/guide/index.md": committed,
	"docs/guide/Other Page.md": "---\ntitle: Other\n---\n\nSame.\n",
	"docs/guidebook/outside.md": "Outside the pages folder.\n",
	"packages/docs/package.json": JSON.stringify({
		private: true,
		type: "module",
		dependencies: {
			"@astrojs/markdown-satteri": "*",
			"@astrojs/starlight": "*",
			astro: "*",
		},
	}),
	"packages/docs/astro.config.ts": readFileSync(
		"src/build/docsReviewSite.config.mjs",
		"utf8",
	),
	"packages/docs/src/content.config.ts": `import { defineCollection } from "astro:content";
import { docsSchema } from "@astrojs/starlight/schema";
import { glob } from "astro/loaders";

export const collections = {
  docs: defineCollection({
    loader: glob({ base: "../../docs/guide", pattern: "**/*.md" }),
    schema: docsSchema(),
  }),
};
`,
};

function freePort(): Promise<number> {
	return new Promise((resolve) => {
		const server = createServer().listen(0, "127.0.0.1", () => {
			const { port } = server.address() as { port: number };
			server.close(() => resolve(port));
		});
	});
}

async function getWhenUp(url: string, child: ChildProcess): Promise<string> {
	for (;;) {
		if (child.exitCode !== null) throw new Error("astro dev exited");
		try {
			return await (await fetch(url)).text();
		} catch {
			await new Promise((resolve) => setTimeout(resolve, 200));
		}
	}
}

describe.skipIf(!existsSync(join(docsModules, "astro")))(
	"the built docs review plugin in another repo's site",
	{ timeout: 120_000 },
	() => {
		// why: Astro cannot compile Starlight when it shares no parent folder with the site
		const temp = mkdtempSync(join(process.cwd(), ".assist-review-"));
		const repo = join(temp, "repo");
		const site = join(repo, "packages/docs");
		const env: NodeJS.ProcessEnv = { ...process.env };
		delete env.ASSIST_DOCS_REVIEW;
		delete env.NODE_ENV;
		for (const key of Object.keys(env))
			if (key.startsWith("VITEST") || key.startsWith("VITE_")) delete env[key];
		env.ASTRO_TELEMETRY_DISABLED = "1";
		// why: run by an agent, astro would otherwise leave its dev server in the background
		env.ASTRO_DEV_BACKGROUND = "1";
		const astro = join(docsModules, "astro/bin/astro.mjs");
		const children: ChildProcess[] = [];
		let reviewEnv = env;
		let log = "";
		let origin = "";
		let html = "";

		beforeAll(async () => {
			for (const [path, content] of Object.entries(files)) {
				mkdirSync(dirname(join(repo, path)), { recursive: true });
				writeFileSync(join(repo, path), content);
			}
			// why: assist is installed under node_modules, which Vite treats differently
			const outdir = join(
				temp,
				"node_modules/@staff0rd/assist/dist/docsReview",
			);
			await buildDocsReview(outdir);
			symlinkSync(
				join(process.cwd(), "node_modules"),
				join(temp, "node_modules/@staff0rd/assist/node_modules"),
				"junction",
			);
			mkdirSync(join(site, "node_modules/@astrojs"), { recursive: true });
			for (const name of [
				"astro",
				"@astrojs/starlight",
				"@astrojs/markdown-satteri",
			])
				symlinkSync(
					realpathSync(join(docsModules, name)),
					join(site, "node_modules", name),
					"junction",
				);
			for (const args of [
				["init", "-q"],
				["add", "-A"],
				["-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "docs"],
			])
				execFileSync("git", args, { cwd: repo });
			writeFileSync(join(repo, "docs/guide/index.md"), current);
			writeFileSync(
				join(repo, "docs/guide/New Page.md"),
				"---\ntitle: Brand new\n---\n\nHello.\n",
			);
			writeFileSync(join(repo, "docs/guidebook/outside.md"), "Changed.\n");
			reviewEnv = {
				...env,
				ASSIST_DOCS_REVIEW: pathToFileURL(join(outdir, "plugin.js")).href,
			};

			const port = await freePort();
			origin = `http://127.0.0.1:${port}`;
			const dev = spawn(
				process.execPath,
				[astro, "dev", "--force", "--host", "127.0.0.1", "--port", `${port}`],
				{ cwd: site, env: reviewEnv },
			);
			children.push(dev);
			for (const stream of [dev.stdout, dev.stderr])
				stream?.on("data", (data: Buffer) => {
					log += data.toString();
				});
			html = await getWhenUp(`${origin}/docs/`, dev);
		}, 120_000);

		afterAll(() => {
			for (const child of children) child.kill();
			rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
		});

		const content = () =>
			html.slice(html.indexOf("sl-markdown-content"), html.indexOf("</main>"));
		const changes = () => {
			const [, json = "[]"] =
				/name="assist-docs-changes" content="([^"]*)"/.exec(html) ?? [];
			return JSON.parse(
				json.replaceAll("&#34;", '"').replaceAll("&quot;", '"'),
			);
		};

		it("renders its marks as marks beside raw HTML the site shows as text", () => {
			expect(content(), log).toContain(
				'<ins class="assist-diff-ins">sleepy</ins>',
			);
			expect(content()).toMatch(/assist-diff-del">(<!--.*?-->)?lazy</);
			expect(content()).toMatch(/assist-diff-added">Wholly new/);
			expect(content()).toMatch(/assist-diff-removed">This paragraph/);
			expect(content()).not.toContain("&lt;ins");
		});

		it("leaves unchanged raw HTML unmarked", () => {
			expect(content()).toContain("&lt;div class=");
			const marks = content().matchAll(
				/<(\w+)[^>]*class="assist-diff-(added|removed|reworded)"/g,
			);
			expect([...marks].map(([, tag, kind]) => `${tag} ${kind}`)).toEqual([
				"p reworded",
				"p removed",
				"h2 added",
				"p added",
			]);
		});

		it("lists the changed pages by the ids and links the site gives them", () => {
			expect(changes()).toMatchObject([
				{ id: "index", href: "/docs/", label: "Goal" },
				{ id: "new-page", href: "/docs/new-page/" },
			]);
			expect(html).toMatch(/<a href="\/docs\/"[^>]*data-assist-changed/);
		});

		it("names the source from the root of the repo", () => {
			expect(html).toContain(
				'name="assist-docs-source" content="docs/guide/index.md"',
			);
			expect(html).toContain('data-docs-source="docs/guide/index.md"');
		});

		it("serves its scripts and styles", async () => {
			expect(html).toContain(".assist-diff-nav");
			const [, script] =
				/<script type="module" src="([^"]*astro:scripts\/page\.js[^"]*)"/.exec(
					html,
				) ?? [];
			const page = await (await fetch(origin + script)).text();
			const urls = [
				...page.matchAll(/import "([^"]*assist-docs-review[^"]*)"/g),
			];
			const bodies = await Promise.all(
				urls.map(async ([, url]) => (await fetch(origin + url)).text()),
			);
			expect(bodies.join("\n")).toContain("assist-diff-nav");
			expect(bodies.join("\n")).toContain("vite:beforeFullReload");
		});

		it("adds nothing to a production build, with or without the variable", async () => {
			const buildSite = (name: string, buildEnv: NodeJS.ProcessEnv) => {
				const root = join(temp, name);
				cpSync(repo, root, {
					recursive: true,
					verbatimSymlinks: true,
					filter: (source) => !source.endsWith(".astro"),
				});
				const cwd = join(root, "packages/docs");
				return new Promise<string>((resolve, reject) => {
					const child = spawn(process.execPath, [astro, "build", "--force"], {
						cwd,
						env: buildEnv,
					});
					children.push(child);
					let output = "";
					for (const stream of [child.stdout, child.stderr])
						stream.on("data", (data: Buffer) => {
							output += data.toString();
						});
					child.on("close", (code) => {
						if (code !== 0) return reject(new Error(output));
						const dist = join(cwd, "dist");
						const texts = readdirSync(dist, {
							recursive: true,
							encoding: "utf8",
						})
							.filter((file) => /\.(html|js|css)$/.test(file))
							.map((file) => readFileSync(join(dist, file), "utf8"));
						resolve(texts.join("\n"));
					});
				});
			};
			const outputs = await Promise.all([
				buildSite("with", reviewEnv),
				buildSite("without", env),
			]);
			for (const output of outputs) {
				expect(output).toContain("sleepy dog");
				expect(output).not.toMatch(/assist-d(iff|ocs)|data-docs-/);
			}
		});
	},
);
