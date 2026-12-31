import { expect, it } from "vitest";
import { unpricedModels } from "./unpricedModels";

it("names each unpriced model once, skipping responses with no tokens", () => {
	const used = { inputTokens: 1, outputTokens: 1 };

	expect(
		unpricedModels([
			{ ...used, model: "gpt-99" },
			{ ...used, model: "gpt-99" },
			{ ...used, model: "claude-opus-5-6" },
			{ ...used, model: "claude-sonnet-5-6", fast: true },
			used,
			{ inputTokens: 0, outputTokens: 0, model: "<synthetic>" },
		]),
	).toEqual(["gpt-99", "claude-sonnet-5-6 (fast mode)", "unnamed model"]);
});
