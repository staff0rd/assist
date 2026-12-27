import type { PrPreview } from "../../../shared/SessionInfoBase";
import type { SessionInfo } from "../types";
import type { SessionSocket } from "../useSessionSocket";
import { PhoneSessionDock } from "./PhoneSessionDock";
import { PhonePendingPreview } from "./PhonePendingPreview";
import { PhoneSessionNativeCard } from "./PhoneSessionNativeCard";
import { pendingPreview } from "./pendingPreview";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";

export function PhoneSessionAsk({
	session,
	selected,
	socket,
	io,
	keyboardOpen,
}: {
	session: SessionInfo;
	selected: PrPreview | undefined;
	socket: SessionSocket;
	io: ReturnType<typeof usePhoneSessionIo>;
	keyboardOpen: boolean;
}) {
	const shared = { session, socket, keyboardOpen };
	const preview = pendingPreview(selected);
	if (preview)
		return (
			<PhonePendingPreview
				key={preview.requestId}
				preview={preview}
				{...shared}
			/>
		);
	return (
		<PhoneSessionNativeCard selected={selected} {...shared}>
			<PhoneSessionDock session={session} io={io} keyboardOpen={keyboardOpen} />
		</PhoneSessionNativeCard>
	);
}
