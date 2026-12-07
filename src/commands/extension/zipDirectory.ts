import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { localHeader } from "./localHeader";
import { centralHeader } from "./centralHeader";
import { endOfCentralDirectory } from "./endOfCentralDirectory";

async function listFiles(dir: string): Promise<string[]> {
	const entries = await readdir(dir, { withFileTypes: true, recursive: true });
	return entries
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name))
		.sort();
}

export async function zipDirectory(dir: string): Promise<Buffer> {
	const locals: Buffer[] = [];
	const centrals: Buffer[] = [];
	let offset = 0;
	for (const file of await listFiles(dir)) {
		const name = Buffer.from(relative(dir, file).split(sep).join("/"));
		const data = await readFile(file);
		const compressed = deflateRawSync(data);
		const header = localHeader(
			name,
			crc32(data),
			compressed.length,
			data.length,
		);
		locals.push(header, name, compressed);
		centrals.push(centralHeader(header, offset), name);
		offset += header.length + name.length + compressed.length;
	}
	const central = Buffer.concat(centrals);
	return Buffer.concat([
		...locals,
		central,
		endOfCentralDirectory(centrals.length / 2, central.length, offset),
	]);
}
