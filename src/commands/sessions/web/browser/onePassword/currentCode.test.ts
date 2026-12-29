import { describe, expect, it } from "vitest";
import { currentCode } from "./currentCode";

const sha1 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
const sha256 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZA====";

describe("currentCode", () => {
	// RFC 6238, appendix B
	it.each([
		[`secret=${sha1}&digits=8`, 59, "94287082"],
		[`secret=${sha1}&digits=8`, 1111111109, "07081804"],
		[`secret=${sha1}&digits=8`, 20000000000, "65353130"],
		[`secret=${sha256}&digits=8&algorithm=SHA256`, 59, "46119246"],
		[`secret=${sha1}`, 59, "287082"],
	])("gives %s at %i as %s", (query, seconds, code) => {
		expect(
			currentCode(`otpauth://totp/Site:sam?${query}`, seconds * 1000),
		).toBe(code);
	});

	it.each([
		"otpauth://hotp/Site?secret=GEZDGNBV&counter=1",
		"otpauth://totp/Site?secret=not-base-32!",
		"otpauth://totp/Site",
		"otpauth://totp/Site?secret=GEZDGNBV&algorithm=MD5",
		"steam://GEZDGNBV",
	])("gives nothing for %s", (address) => {
		expect(currentCode(address)).toBeUndefined();
	});
});
