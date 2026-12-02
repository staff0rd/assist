import { describe, expect, it } from "vitest";
import { usageAccount } from "./usageAccount";

describe("usageAccount", () => {
	it("maps an SDK harness to the plan account it draws on", () => {
		expect(usageAccount("claude-sdk")).toBe("claude");
		expect(usageAccount("codex-sdk")).toBe("codex");
	});

	it("keeps a harness that is its own account", () => {
		expect(usageAccount("claude")).toBe("claude");
		expect(usageAccount("pi")).toBe("pi");
	});
});
