import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import docsReviewPlugin from "../../docs/review/docsReviewPlugin";
import { findBuiltinDeny } from "../cliHook/findBuiltinDeny";
import { docsReviewEnv } from "../run/docsReviewEnv";
import { docsReviewSetup } from "./docsReviewSetup";

type PluginOptions = Parameters<typeof docsReviewPlugin>[0];

const pluginStandIn =
	"data:text/javascript,export default (options) => options";

/** Runs the printed snippet in node, as a site's config would, with a stand-in
 * for the plugin that returns the options it is given. */
function runSnippet(
	printed: string,
	pluginEnv: Record<string, string>,
): PluginOptions[] {
	const snippet = printed.match(/^ +plugins: [\s\S]*?: \[\],$/m)?.[0];
	const script = `const config = { ${snippet} }; console.log(JSON.stringify(config.plugins));`;
	const { ASSIST_DOCS_REVIEW: _, ...env } = process.env;
	const output = execFileSync(
		process.execPath,
		["--input-type=module", "-e", script],
		{ env: { ...env, ...pluginEnv }, encoding: "utf8" },
	);
	return JSON.parse(output);
}

function standInEnv(): Record<string, string> {
	const names = Object.keys(docsReviewEnv({ server: "docs" }) ?? {});
	return Object.fromEntries(names.map((name) => [name, pluginStandIn]));
}

describe("docsReviewSetup", () => {
	let printed: string;

	beforeEach(() => {
		const log = vi.spyOn(console, "log").mockImplementation(() => {});
		docsReviewSetup();
		printed = log.mock.calls.flat().join("\n");
	});

	afterEach(() => vi.restoreAllMocks());

	it("prints every setup step", () => {
		expect(printed).toContain("server: docs");
		expect(printed).toContain("Set pages to the folder");
		expect(printed).toContain("astro dev --force");
		expect(printed).toContain("Restart the preview after updating assist");
	});

	it("prints a run entry command the cli hook lets an agent run", () => {
		const command = printed.match(/assist run add .*/)?.[0] ?? "";

		expect(command).toContain("--server docs");
		expect(findBuiltinDeny([command])).toBeUndefined();
	});

	it("loads the plugin only from the variable assist run sets", () => {
		expect(runSnippet(printed, standInEnv())).toHaveLength(1);
		expect(runSnippet(printed, {})).toEqual([]);
	});

	it("passes the pages folder in the option the plugin reads", async () => {
		const [options] = runSnippet(printed, standInEnv());
		const root = resolve("no-such-repo/packages/docs");
		const warn = vi.fn();

		await docsReviewPlugin(options).hooks["config:setup"]({
			command: "dev",
			config: {},
			astroConfig: {
				root: pathToFileURL(`${root}/`),
				base: "/",
				markdown: {},
			},
			logger: { warn },
			updateConfig: vi.fn(),
			addIntegration: vi.fn(),
			addRouteMiddleware: vi.fn(),
		});

		expect(warn).toHaveBeenCalledWith(
			expect.stringContaining(resolve(root, "../../docs/guide")),
		);
	});
});
