import { currentExecutionIdentity } from "../../shared/currentExecutionIdentity";
import { readSchemaLockOrThrow } from "../schema/isSchemaLocked";

function refuse(lines: string[]): never {
	for (const line of lines) console.error(line);
	process.exit(1);
}

const isBehindGuard = (error: unknown): boolean =>
	error instanceof Error && error.message.includes("database is behind");

async function readLockForMigrate(
	identity: Parameters<typeof readSchemaLockOrThrow>[0],
): Promise<boolean> {
	try {
		return await readSchemaLockOrThrow(identity);
	} catch (error) {
		if (!isBehindGuard(error)) return true;
		refuse([
			"Error: refusing to run `assist db migrate` — the shared database is behind this build, so the schema unlock could not be read.",
			"Its pending migrations are released; `assist update` applies them. Nothing was applied.",
		]);
	}
}

export async function refuseLockedMigrate(): Promise<void> {
	const identity = currentExecutionIdentity();
	if (!identity || !(await readLockForMigrate(identity))) return;
	refuse([
		"Error: refusing to run `assist db migrate` — it applies migrations to the shared database, and schema is locked for this session.",
		"Confirm the schema change with the user first, then run `assist schema unlock` and wait for them to confirm the PIN. To verify a migration, use `createTestDb` in a test instead. Nothing was applied.",
	]);
}
