import type { ClientTiming } from "../../../shared/ClientTiming";
import { createBatchReporter } from "../clientFailures/createBatchReporter";

export const queueClientTimingReport = createBatchReporter<ClientTiming>(
	"/api/client-timings",
	"timings",
);
