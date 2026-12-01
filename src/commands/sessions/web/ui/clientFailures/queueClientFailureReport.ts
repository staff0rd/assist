import type { ClientFailure } from "../../../shared/ClientFailure";
import { createBatchReporter } from "./createBatchReporter";

export const queueClientFailureReport = createBatchReporter<ClientFailure>(
	"/api/client-errors",
	"failures",
);
