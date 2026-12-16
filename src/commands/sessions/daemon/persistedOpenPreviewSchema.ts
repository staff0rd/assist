import { z } from "zod";
import type { PrPreview } from "../shared/SessionInfoBase";

const showSchema = z.custom<PrPreview>(
	(value) =>
		typeof value === "object" &&
		value !== null &&
		typeof (value as PrPreview).requestId === "string" &&
		(value as PrPreview).kind === "show",
);

/** One open preview tab, newest first: a decision preview is reopened by
 * re-running its deferred command (matched by previewKey); a show is stored
 * whole, as no command re-opens it. */
export const persistedOpenPreviewSchema = z.union([
	z.object({ previewKey: z.string() }),
	z.object({ show: showSchema }),
]);

export type PersistedOpenPreview = z.infer<typeof persistedOpenPreviewSchema>;
