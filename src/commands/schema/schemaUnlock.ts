import chalk from "chalk";
import { issueUnlockPin } from "../notify/issueUnlockPin";
import { pinConfirmVerb, pinDeliveryTarget } from "../notify/pinDeliveryTarget";
import { getSchemaUnlockPinPath } from "./getSchemaUnlockPinPath";
import { resolveSchemaUnlockScope } from "./resolveSchemaUnlockScope";

export async function schemaUnlock(): Promise<void> {
	const scope = await resolveSchemaUnlockScope();
	if (!scope) return;

	const delivery = await issueUnlockPin({
		area: "schema",
		label: scope.label,
		pinPath: getSchemaUnlockPinPath,
		state: scope.state,
	});

	if (!delivery.delivered) {
		console.error(
			chalk.red(
				"Could not deliver the confirmation pin via notification.\nSchema files cannot be unlocked until the notification channel works.",
			),
		);
		process.exitCode = 1;
		return;
	}

	console.log(
		`A confirmation pin was sent to ${pinDeliveryTarget(delivery)}.\nTo let ${scope.scope} change database schema files, the user ${pinConfirmVerb(delivery)} in this session:\n${chalk.cyan("  assist schema confirm <PIN>")}\nWait for the user to confirm before changing the schema.`,
	);
}
