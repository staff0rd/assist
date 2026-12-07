const MASK = (1n << 64n) - 1n;
export const K0 = 0xc3a5c85c97cb3127n;
export const K1 = 0xb492b66fbe98f273n;
export const K2 = 0x9ae16a3b2f90404fn;
export const K3 = 0xc949d7c7509e6557n;
const KMUL = 0x9ddfea08eb382d69n;

const u64 = (value: bigint) => value & MASK;
export const mul = (a: bigint, b: bigint) => u64(a * b);
export const add = (...values: bigint[]) =>
	u64(values.reduce((sum, v) => sum + v));
export const sub = (a: bigint, b: bigint) => u64(a - b);
export const rotate = (value: bigint, shift: bigint) =>
	shift === 0n ? value : u64((value >> shift) | (value << (64n - shift)));
export const shiftMix = (value: bigint) => value ^ (value >> 47n);

export function hashLen16(u: bigint, v: bigint): bigint {
	let a = mul(u ^ v, KMUL);
	a ^= a >> 47n;
	let b = mul(v ^ a, KMUL);
	b ^= b >> 47n;
	return mul(b, KMUL);
}
