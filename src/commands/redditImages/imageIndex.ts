import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { saveJson } from "../../shared/loadJson";
import { imagesDir } from "./imagesDir";

import { pageFailure } from "./pageFailure";
import { safeRedditUrl } from "./safeRedditUrl";
import { stopCodes } from "./stopPolicy";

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
	// why: a failure saved by another version of assist must not make the whole index unreadable
	lastFailure: pageFailure.optional().catch(undefined),
	/** Set at a block and kept until the user clears it; `at` is in milliseconds. */
	block: z
		.object({
			// why: blocks saved before codes were kept have none
			code: z.enum(stopCodes).catch("blocked"),
			reason: z
				.string()
				.transform((reason) =>
					/^(?:i\.redd\.it answered with )?HTTP \d{3}$/.test(reason) ||
					[
						"Reddit requested an interactive check",
						"Reddit blocked the request",
						"Reddit redirected away from the feed",
						"Reddit is signed in",
						"i.redd.it returned a non-image response",
					].includes(reason)
						? reason
						: "Reddit collection blocked (details redacted)",
				),
			url: z.string().optional().transform(safeRedditUrl),
			at: z.number(),
			failure: pageFailure.optional().catch(undefined),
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
		} catch {
			// why: starting afresh would forget today's downloads and exceed the cap
			throw new Error(`could not read ${path}`);
		}
	},
	save(index: ImageIndex): void {
		saveJson(join("reddit-images", FILE), indexSchema.parse(index));
	},
};
