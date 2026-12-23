import { expect, it } from "vitest";
import { modelLabel } from "./modelLabel";

it.each([
	["claude-opus-5-6", "Opus 5.6"],
	["claude-opus-5-6[1m]", "Opus 5.6"],
	["claude-haiku-4-5-20251001", "Haiku 4.5"],
	["claude-sonnet-4-20250514", "Sonnet 4"],
	["custom-model", "custom-model"],
])("labels %s as %s", (model, label) => {
	expect(modelLabel(model)).toBe(label);
});
