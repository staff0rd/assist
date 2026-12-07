import { K2, K3, mul, add, rotate, shiftMix, hashLen16 } from "./hashLen16";
import { hashLongerThan64 } from "./hashLongerThan64";
import { hashLen33to64 } from "./hashLen33to64";
import { hashLen17to32 } from "./hashLen17to32";

function hashLen0to16(s: Buffer): bigint {
	const len = BigInt(s.length);
	if (s.length > 8) {
		const a = s.readBigUInt64LE(0);
		const b = s.readBigUInt64LE(s.length - 8);
		return hashLen16(a, rotate(add(b, len), len)) ^ b;
	}
	if (s.length >= 4) {
		const a = BigInt(s.readUInt32LE(0));
		return hashLen16(add(len, a << 3n), BigInt(s.readUInt32LE(s.length - 4)));
	}
	if (s.length > 0) {
		const y = BigInt(s[0] + (s[s.length >> 1] << 8));
		const z = BigInt(s.length + (s[s.length - 1] << 2));
		return mul(shiftMix(mul(y, K2) ^ mul(z, K3)), K2);
	}
	return K2;
}

export function cityHash64(s: Buffer): bigint {
	if (s.length <= 16) return hashLen0to16(s);
	if (s.length <= 32) return hashLen17to32(s);
	if (s.length <= 64) return hashLen33to64(s);
	return hashLongerThan64(s);
}
