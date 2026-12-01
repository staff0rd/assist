import { readFileSync } from "node:fs";
import { join } from "node:path";

/** A small shop page with a search form, buttons and a textarea. */
export const shopPageHtml = readFileSync(
	join(import.meta.dirname, "shopPage.html"),
	"utf8",
);
