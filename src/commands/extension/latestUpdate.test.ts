import { describe, expect, it } from "vitest";
import { latestUpdate } from "./latestUpdate";

const manifest = JSON.stringify({
	browser_specific_settings: { gecko: { id: "criteria@example.com" } },
});

describe("latestUpdate", () => {
	it("reads the last signed version for the extension id", () => {
		const updates = JSON.stringify({
			addons: {
				"criteria@example.com": {
					updates: [
						{ version: "0.748.0", update_link: "https://example.com/a.xpi" },
						{ version: "0.749.0", update_link: "https://example.com/b.xpi" },
					],
				},
			},
		});
		expect(latestUpdate(manifest, updates)?.version).toBe("0.749.0");
	});

	it("is undefined when the update manifest has no entry for the id", () => {
		expect(latestUpdate(manifest, '{"addons":{}}')).toBeUndefined();
	});
});
