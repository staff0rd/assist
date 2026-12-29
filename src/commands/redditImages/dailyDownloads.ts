import { CollectionStopError } from "./CollectionStopError";
import { DAILY_CAP } from "./constants";
import { type ImageIndex, imageIndex } from "./imageIndex";

function localDay(now: Date): string {
	const pad = (part: number) => String(part).padStart(2, "0");
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const dailyDownloads = {
	today({ downloads }: ImageIndex, now = new Date()): number {
		return downloads.day === localDay(now) ? downloads.count : 0;
	},
	requireRoom(index: ImageIndex): void {
		if (dailyDownloads.today(index) >= DAILY_CAP)
			throw new CollectionStopError(
				"daily-limit",
				`today's limit of ${DAILY_CAP} image downloads on this computer is used up`,
			);
	},
	/** Saves the attempt before it is made, so that one cut short still counts. */
	countAttempt(index: ImageIndex): void {
		dailyDownloads.requireRoom(index);
		const now = new Date();
		index.downloads = {
			day: localDay(now),
			count: dailyDownloads.today(index, now) + 1,
		};
		imageIndex.save(index);
	},
};
