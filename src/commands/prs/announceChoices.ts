import { mkdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { getStoreDir, saveJson } from "../../shared/loadJson";
import type { PrLink } from "./fetchPrLink";

type AnnouncedPr = Pick<PrLink, "repo" | "number">;

const relativeDir = join("slack", "announce");

const fileName = ({ repo, number }: AnnouncedPr) =>
	`${encodeURIComponent(`${repo.toLowerCase()}#${number}`)}.json`;

/** Shared by every session: the choice is often made in one and acted on in the next. */
export const announceChoices = {
	record({ repo, number }: AnnouncedPr): void {
		mkdirSync(join(getStoreDir(), relativeDir), { recursive: true });
		saveJson(join(relativeDir, fileName({ repo, number })), { repo, number });
	},
	/** True once per recorded choice, so one choice never announces twice. */
	take(pr: AnnouncedPr): boolean {
		try {
			unlinkSync(join(getStoreDir(), relativeDir, fileName(pr)));
			return true;
		} catch {
			return false;
		}
	},
};
