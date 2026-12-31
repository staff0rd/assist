const SERVE_WRITE_ATTEMPTS = 5;

type ServeStep<T> = { args?: string[]; outcome: T };

type WriteDeps = {
	serve: (args: string[]) => Promise<void>;
	sleep: (ms: number) => Promise<void>;
	retryable?: (error: unknown) => boolean;
};

/** Runs the planned write, planning again before each retry so a changed Serve
 * config is never written over. A plan without `args` needs no write. */
export async function writeServeEntry<T>(
	plan: () => Promise<ServeStep<T>>,
	{ serve, sleep, retryable = () => true }: WriteDeps,
): Promise<{ wrote: boolean; outcome: T }> {
	for (let attempt = 1; ; attempt++) {
		const { args, outcome } = await plan();
		if (!args) return { wrote: false, outcome };
		try {
			await serve(args);
			return { wrote: true, outcome };
		} catch (error) {
			if (attempt >= SERVE_WRITE_ATTEMPTS || !retryable(error)) throw error;
			await sleep(attempt * 500 + Math.random() * 500);
		}
	}
}
