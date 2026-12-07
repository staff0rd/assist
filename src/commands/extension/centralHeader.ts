export function centralHeader(local: Buffer, offset: number): Buffer {
	const header = Buffer.alloc(46);
	header.writeUInt32LE(0x02014b50, 0);
	header.writeUInt16LE(20, 4);
	local.copy(header, 6, 4, 30);
	header.writeUInt32LE(offset, 42);
	return header;
}
