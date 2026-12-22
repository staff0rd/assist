import { describe, expect, it } from "vitest";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { formatShorteningRequest } from "./formatShorteningRequest";

function payload(overrides: Partial<AdvicePayload> = {}): AdvicePayload {
	return {
		markdown: "",
		chars: 90_271,
		omitted: 1_271,
		sections: [
			{
				title: "Asking questions",
				source: "shipped",
				scope: "q",
				start: 0,
				chars: 956,
			},
			{
				title: "Your rules",
				source: "rules",
				scope: "advice.rules",
				start: 0,
				chars: 2102,
			},
			{
				title: "Session IDs",
				source: "shipped",
				scope: "s",
				start: 0,
				chars: 407,
			},
		],
		scopes: [
			{ id: "repo-db", chars: 300 },
			{ id: "user-db", chars: 1612 },
			{ id: "user-node", chars: 0 },
		],
		...overrides,
	};
}

const codex = { harness: "codex", path: "/repo" } as const;

describe("formatShorteningRequest", () => {
	it("states the size and how much is not loaded", () => {
		expect(formatShorteningRequest(payload(), codex)).toContain(
			"are 90,271 chars, and the last 1,271 do not fit",
		);
	});

	it("says nothing is left out when everything loads", () => {
		const request = formatShorteningRequest(payload({ omitted: 0 }), codex);
		expect(request).toContain("are 90,271 chars.");
		expect(request).not.toContain("do not fit");
	});

	it("splits shipped and your rules", () => {
		expect(formatShorteningRequest(payload(), codex)).toContain(
			"- Shipped by assist: 88,169\n- Your rules: 2,102\n- Shared rules: 0",
		);
	});

	it("lists sections largest first with their source", () => {
		expect(formatShorteningRequest(payload(), codex)).toContain(
			"Largest sections:\n- Your rules (your rules): 2,102\n- Asking questions (shipped by assist): 956\n- Session IDs (shipped by assist): 407",
		);
	});

	it("lists contributing scopes largest first", () => {
		expect(formatShorteningRequest(payload(), codex)).toContain(
			"advice.rules chars by scope:\n- user-db: 1,612\n- repo-db: 300\n\n",
		);
	});

	it("sends shared rule changes through their own commands", () => {
		expect(formatShorteningRequest(payload(), codex)).toContain(
			"`assist rules shared edit`",
		);
	});

	it("omits the scope sizes when no scope contributes", () => {
		expect(
			formatShorteningRequest(payload({ scopes: [] }), codex),
		).not.toContain("chars by scope");
	});

	it.each(["claude", "claude-sdk"] as const)(
		"audits a file of the instructions before shortening on %s",
		(harness) => {
			const request = formatShorteningRequest(payload(), {
				harness,
				path: "/repo",
			});
			const audit = request.indexOf("output of `assist advise` to a scratch");
			expect(audit).toBeGreaterThan(-1);
			expect(request.indexOf("propose shorter wording")).toBeGreaterThan(audit);
			expect(request).toContain("don't apply its proposed diff");
			expect(request).toContain("tell me the audit was skipped");
			expect(request).toContain(
				"findings about the shipped sections in this session only",
			);
		},
	);

	it.each(["codex", "codex-sdk", "pi"] as const)(
		"shortens without an audit on %s",
		(harness) => {
			const request = formatShorteningRequest(payload(), {
				harness,
				path: "/repo",
			});
			expect(request).toContain("Propose shorter wording");
			expect(request).not.toContain("audit");
		},
	);

	it.each(["claude", "codex"] as const)(
		"names the commands, repo path and web server on %s",
		(harness) => {
			const request = formatShorteningRequest(
				payload({ server: "http://localhost:3102" }),
				{ harness, path: "/my repo" },
			);
			const options =
				'--scope <id> --path "/my repo" --server http://localhost:3102';
			expect(request).toContain('`assist rules list "/my repo" --scopes`');
			expect(request).toContain(
				`assist rules propose edit "<title>" --text "<new text>" ${options}`,
			);
			expect(request).toContain(
				`assist rules propose delete "<title>" ${options}`,
			);
			expect(request).toContain("Don't edit advice.rules or any config");
		},
	);

	it("leaves the server to the command's default when a node does not report it", () => {
		expect(formatShorteningRequest(payload(), codex)).not.toContain("--server");
	});
});
