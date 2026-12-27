import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { saveJson } from "../../shared/loadJson";
import { imagesDir } from "./imagesDir";

const FILE = "index.json";

const storedImageSchema = z.object({
	file: z.string(),
	sha256: z.string(),
	width: z.number(),
	height: z.number(),
	sourceUrl: z.string(),
	postUrl: z.string(),
	postTitle: z.string(),
	/** When a read last returned it, in milliseconds; absent until one has. */
	servedAt: z.number().optional(),
});

const indexSchema = z.object({
	images: z.array(storedImageSchema),
	/** Source URLs downloaded once and not kept. `small` is no longer added: it marks images under 1080 pixels deleted before sizes were stored. */
	rejected: z.record(z.string(), z.enum(["small", "duplicate", "unsupported"])),
	downloads: z.object({ day: z.string(), count: z.number() }),
	/** Set at a block and kept until the user clears it; `at` is in milliseconds. */
	block: z
		.object({
			reason: z.string(),
			url: z.string().optional(),
			at: z.number(),
		})
		.optional(),
});

export type StoredImage = z.infer<typeof storedImageSchema>;

export type ImageIndex = z.infer<typeof indexSchema>;

export const imageIndex = {
	load(): ImageIndex {
		const path = join(imagesDir(), FILE);
		if (!existsSync(path))
			return { images: [], rejected: {}, downloads: { day: "", count: 0 } };
		try {
			return indexSchema.parse(JSON.parse(readFileSync(path, "utf8")));
		} catch (error) {
			// why: starting afresh would forget today's downloads and exceed the cap
			throw new Error(`could not read ${path}: ${(error as Error).message}`);
		}
	},
	save(index: ImageIndex): void {
		saveJson(join("reddit-images", FILE), index);
	},
};
