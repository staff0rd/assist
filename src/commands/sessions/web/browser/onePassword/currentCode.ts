import { createHmac } from "node:crypto";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function decodeBase32(text: string): Buffer | undefined {
	const bits = [...text.toUpperCase().replace(/[\s=-]/g, "")].map((char) =>
		BASE32.indexOf(char),
	);
	if (bits.length === 0 || bits.includes(-1)) return undefined;
	const joined = bits.map((n) => n.toString(2).padStart(5, "0")).join("");
	const bytes = joined.match(/.{8}/g) ?? [];
	return Buffer.from(bytes.map((byte) => Number.parseInt(byte, 2)));
}

/** The one-time code that an `otpauth://totp/` address gives now; undefined for any other kind. */
export function currentCode(
	otpauth: string,
	now: number = Date.now(),
): string | undefined {
	if (!/^otpauth:\/\/totp\//i.test(otpauth)) return undefined;
	const query = otpauth.split("?")[1] ?? "";
	const params = new URLSearchParams(query);
	const secret = decodeBase32(params.get("secret") ?? "");
	const algorithm = (params.get("algorithm") ?? "SHA1").toLowerCase();
	const digits = Number(params.get("digits") ?? 6);
	const period = Number(params.get("period") ?? 30);
	if (!secret || !/^sha(1|256|512)$/.test(algorithm)) return undefined;
	if (!(digits >= 6 && digits <= 10) || !(period > 0)) return undefined;
	const counter = Buffer.alloc(8);
	counter.writeBigUInt64BE(BigInt(Math.floor(now / 1000 / period)));
	const mac = createHmac(algorithm, secret).update(counter).digest();
	const offset = mac[mac.length - 1] & 0xf;
	const number = (mac.readUInt32BE(offset) & 0x7fffffff) % 10 ** digits;
	return String(number).padStart(digits, "0");
}
