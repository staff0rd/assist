import { describe, expect, it } from "vitest";
import { formatExtensionUpdate } from "../browser/formatExtensionUpdate";
import { extensionUpdateStatus } from "./extensionUpdateStatus";

const latest = { version: "0.985.0", update_link: "https://x/0.985.0.xpi" };

describe("extensionUpdateStatus", () => {
	it("offers the link when the connected extension is older", () => {
		const status = extensionUpdateStatus("0.984.0", { latest });
		expect(status).toEqual({
			connected: "0.984.0",
			latest: "0.985.0",
			updateLink: latest.update_link,
			installLink: latest.update_link,
			behind: true,
			unsigned: undefined,
		});
		expect(formatExtensionUpdate(status)).toBe(
			"latest signed: v0.985.0 (behind; the assist web UI offers the install link)",
		);
	});

	it("is up to date at the latest version", () => {
		const status = extensionUpdateStatus("0.985.0", { latest });
		expect(status.behind).toBe(false);
		expect(status.updateLink).toBeUndefined();
		expect(status.installLink).toBe(latest.update_link);
		expect(formatExtensionUpdate(status)).toBe(
			"latest signed: v0.985.0 (up to date)",
		);
	});

	it("compares a locally built version by its release part", () => {
		expect(extensionUpdateStatus("0.984.0.3", { latest }).behind).toBe(true);
		const status = extensionUpdateStatus("0.985.0.2", { latest });
		expect(status.behind).toBe(false);
		expect(status.connected).toBe("0.985.0.2");
	});

	it("keeps the install link when not connected, and drops it when the latest is unknown", () => {
		expect(extensionUpdateStatus(undefined, { latest }).installLink).toBe(
			latest.update_link,
		);
		expect(
			extensionUpdateStatus("0.984.0", undefined).installLink,
		).toBeUndefined();
	});

	it("is not behind when newer than the latest signed build or not connected", () => {
		expect(extensionUpdateStatus("0.986.0", { latest }).behind).toBe(false);
		expect(extensionUpdateStatus(undefined, { latest }).behind).toBe(false);
		expect(extensionUpdateStatus("1.0.0-dev", undefined).behind).toBe(false);
	});

	it("says when the latest signed build is unknown", () => {
		expect(
			formatExtensionUpdate(extensionUpdateStatus("0.984.0", undefined)),
		).toBe("latest signed: unknown (updates.json unreachable)");
	});

	it("reports a released version whose signing is pending or failed", () => {
		const status = extensionUpdateStatus("0.985.0", {
			latest,
			unsigned: { version: "0.990.0", signing: "failed" },
		});
		expect(status.unsigned).toEqual({ version: "0.990.0", signing: "failed" });
		expect(formatExtensionUpdate(status)).toBe(
			"latest signed: v0.985.0 (installed)\nlatest released: v0.990.0 (signing failed; not installable yet)",
		);
		expect(
			formatExtensionUpdate(
				extensionUpdateStatus("0.984.0", {
					latest,
					unsigned: { version: "0.990.0", signing: "pending" },
				}),
			),
		).toBe(
			"latest signed: v0.985.0 (behind; the assist web UI offers the install link)\nlatest released: v0.990.0 (pending signing; not installable yet)",
		);
	});

	it("drops the unsigned version when the connected extension already has it", () => {
		const status = extensionUpdateStatus("0.990.0", {
			latest,
			unsigned: { version: "0.990.0", signing: "pending" },
		});
		expect(status.unsigned).toBeUndefined();
		expect(formatExtensionUpdate(status)).toBe(
			"latest signed: v0.985.0 (up to date)",
		);
	});
});
