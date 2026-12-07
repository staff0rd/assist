import { K0, K1, K2, K3, mul, add, sub, rotate, hashLen16 } from "./hashLen16";

export function hashLen17to32(s: Buffer): bigint {
	const len = s.length;
	const a = mul(s.readBigUInt64LE(0), K1);
	const b = s.readBigUInt64LE(8);
	const c = mul(s.readBigUInt64LE(len - 8), K2);
	const d = mul(s.readBigUInt64LE(len - 16), K0);
	return hashLen16(
		add(rotate(sub(a, b), 43n), rotate(c, 30n), d),
		add(sub(add(a, rotate(b ^ K3, 20n)), c), BigInt(len)),
	);
}
