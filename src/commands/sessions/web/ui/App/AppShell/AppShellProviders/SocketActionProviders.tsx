import type { ReactNode } from "react";
import { KeepNewSessionSettingsContext } from "../../../useKeepNewSessionSettings";
import { ReadContextContext } from "../../../useReadContext";
import type { SessionSocket } from "../../../useSessionSocket";
import { ShowBrowserPromptContext } from "../../../useShowBrowserPrompt";

export function SocketActionProviders({
	socket,
	children,
}: {
	socket: SessionSocket;
	children: ReactNode;
}) {
	return (
		<ReadContextContext.Provider value={socket.readContext}>
			<ShowBrowserPromptContext.Provider value={socket.showBrowserPrompt}>
				<KeepNewSessionSettingsContext.Provider
					value={socket.keepNewSessionSettings}
				>
					{children}
				</KeepNewSessionSettingsContext.Provider>
			</ShowBrowserPromptContext.Provider>
		</ReadContextContext.Provider>
	);
}
