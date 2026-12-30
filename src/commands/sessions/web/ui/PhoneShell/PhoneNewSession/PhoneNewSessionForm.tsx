import { HarnessNotice } from "../../App/AppShell/AppOverlays/NewSessionLayer/HarnessNotice";
import { NewSessionModeError } from "../../App/AppShell/AppOverlays/NewSessionLayer/NewSessionModeError";
import { newSessionModes } from "../../App/AppShell/AppOverlays/NewSessionLayer/newSessionModes";
import Box from "@mui/material/Box";
import { PhoneModeSelector } from "./PhoneModeSelector";
import { PhoneNewSessionPrompt } from "./PhoneNewSessionPrompt";
import { PhoneRepoRow } from "./PhoneRepoRow";
import { PhoneRunOn } from "./PhoneRunOn";
import { PhoneSheetButton } from "../PhoneSheetButton";
import type { PhoneNewSession } from "./usePhoneNewSession";

export function PhoneNewSessionForm({
	form,
	onPickRepo,
	onSubmit,
}: {
	form: PhoneNewSession;
	onPickRepo: () => void;
	onSubmit: () => void;
}) {
	const { placeholder, submitLabel } = newSessionModes[form.mode];
	return (
		<>
			<PhoneModeSelector form={form} />
			<NewSessionModeError error={form.modeError} onRetry={form.retryMode} />
			<PhoneNewSessionPrompt form={form} placeholder={placeholder} />
			<PhoneRepoRow cwd={form.cwd} onClick={onPickRepo} />
			<PhoneRunOn form={form} />
			{form.missing && (
				<Box sx={{ mt: 2 }}>
					<HarnessNotice
						missing={form.missing}
						selected={form.harness}
						node={form.node}
					/>
				</Box>
			)}
			<PhoneSheetButton disabled={!form.canSubmit} onClick={onSubmit}>
				{submitLabel}
			</PhoneSheetButton>
		</>
	);
}
