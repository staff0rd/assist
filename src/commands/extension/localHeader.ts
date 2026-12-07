const DOS_DATE_1980_01_01 = 0x21;

export function localHeader(
	name: Buffer,
	crc: number,
	size: number,
	raw: number,
) {
	const header = Buffer.alloc(30);
	header.writeUInt32LE(0x04034b50, 0);
	header.writeUInt16LE(20, 4);
	header.writeUInt16LE(0x0800, 6);
	header.writeUInt16LE(8, 8);
	header.writeUInt16LE(0, 10);
	header.writeUInt16LE(DOS_DATE_1980_01_01, 12);
	header.writeUInt32LE(crc, 14);
	header.writeUInt32LE(size, 18);
	header.writeUInt32LE(raw, 22);
	header.writeUInt16LE(name.length, 26);
	return header;
}
