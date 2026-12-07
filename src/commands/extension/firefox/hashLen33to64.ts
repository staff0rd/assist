import { K0, K2, mul, add, rotate, shiftMix } from "./hashLen16";

export function hashLen33to64(s: Buffer): bigint {
	const len = s.length;
	const at = (offset: number) => s.readBigUInt64LE(offset);
	const [vf, vs] = halfLen33to64(
		s,
		8,
		16,
		add(at(0), mul(add(BigInt(len), at(len - 16)), K0)),
		at(24),
	);
	const [wf, ws] = halfLen33to64(
		s,
		len - 24,
		len - 16,
		add(at(16), at(len - 32)),
		at(len - 8),
	);
	const r = shiftMix(add(mul(add(vf, ws), K2), mul(add(wf, vs), K0)));
	return mul(shiftMix(add(mul(r, K0), vs)), K2);
}

function halfLen33to64(
	s: Buffer,
	first: number,
	second: number,
	start: bigint,
	seed: bigint,
): [bigint, bigint] {
	let a = start;
	const b = rotate(add(a, seed), 52n);
	let c = rotate(a, 37n);
	a = add(a, s.readBigUInt64LE(first));
	c = add(c, rotate(a, 7n));
	a = add(a, s.readBigUInt64LE(second));
	return [add(a, seed), add(b, rotate(a, 31n), c)];
}
