import { K0, K1, mul, add, rotate, shiftMix, hashLen16 } from "./hashLen16";

function weakHashLen32WithSeeds(
	s: Buffer,
	offset: number,
	seedA: bigint,
	seedB: bigint,
): [bigint, bigint] {
	const w = s.readBigUInt64LE(offset);
	const x = s.readBigUInt64LE(offset + 8);
	const y = s.readBigUInt64LE(offset + 16);
	const z = s.readBigUInt64LE(offset + 24);
	let a = add(seedA, w);
	let b = rotate(add(seedB, a, z), 21n);
	const c = a;
	a = add(a, x, y);
	b = add(b, rotate(a, 44n));
	return [add(a, z), add(b, c)];
}

export function hashLongerThan64(s: Buffer): bigint {
	const at = (offset: number) => s.readBigUInt64LE(offset);
	const len = s.length;
	let x = at(0);
	let y = at(len - 16) ^ K1;
	let z = at(len - 56) ^ K0;
	let v = weakHashLen32WithSeeds(s, len - 64, BigInt(len), y);
	let w = weakHashLen32WithSeeds(s, len - 32, mul(BigInt(len), K1), K0);
	z = add(z, mul(shiftMix(v[1]), K1));
	x = mul(rotate(add(z, x), 39n), K1);
	y = mul(rotate(y, 33n), K1);
	const blocks = Math.floor((len - 1) / 64);
	for (let block = 0; block < blocks; block++) {
		const o = block * 64;
		x = mul(rotate(add(x, y, v[0], at(o + 16)), 37n), K1);
		y = mul(rotate(add(y, v[1], at(o + 48)), 42n), K1);
		x ^= w[1];
		y ^= v[0];
		z = rotate(z ^ w[0], 33n);
		v = weakHashLen32WithSeeds(s, o, mul(v[1], K1), add(x, w[0]));
		w = weakHashLen32WithSeeds(s, o + 32, add(z, w[1]), y);
		[z, x] = [x, z];
	}
	return hashLen16(
		add(hashLen16(v[0], w[0]), mul(shiftMix(y), K1), z),
		add(hashLen16(v[1], w[1]), x),
	);
}
