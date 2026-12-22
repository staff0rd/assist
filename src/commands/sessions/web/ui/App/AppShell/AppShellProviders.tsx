import type { ReactNode } from "react";
import { ApiNodeContext } from "../../useApiNode";
import { NodeSelectionContext } from "../../useNodeSelectionContext";
import { ReadContextContext } from "../../useReadContext";
import { RepoSelectionContext } from "../../useRepoSelectionContext";
import { ShowBrowserPromptContext } from "../../useShowBrowserPrompt";
import { SessionLaunchContext } from "../../useSessionLaunchContext";
import { CardModeProvider } from "./AppShellProviders/CardModeProvider";
import { TextSizeProvider } from "./AppShellProviders/TextSizeProvider";
import { useNodeUpdates } from "./AppShellProviders/useNodeUpdates";
import { NodeUpdatesContext } from "./useNodeUpdatesContext";
import { LocalRestartContext } from "./useLocalRestartContext";
import { useRestartedServerReload } from "./useRestartedServerReload";
import { useWebserverRestart } from "./useWebserverRestart";
import { SidebarCollapsedContext } from "../useSidebarCollapsedContext";
import { HistorySearchQueryProvider } from "../useHistorySearchQuery";
import type { useAppShell } from "./useAppShell";

export function AppShellProviders({
	shell,
	children,
}: {
	shell: ReturnType<typeof useAppShell>;
	children: ReactNode;
}) {
	const { socket, selection, launch, sidebarCollapse } = shell;
	const updates = useNodeUpdates(socket.nodeSelection);
	const localRestart = useWebserverRestart("webserver", socket.reconnecting);
	useRestartedServerReload(socket.reconnecting);
	return (
		<NodeUpdatesContext.Provider value={updates}>
			<LocalRestartContext.Provider value={localRestart}>
				<SidebarCollapsedContext.Provider value={sidebarCollapse}>
					<RepoSelectionContext.Provider value={selection}>
						<NodeSelectionContext.Provider value={socket.nodeSelection}>
							<ApiNodeContext.Provider value={selection.selectedNode}>
								<SessionLaunchContext.Provider value={launch}>
									<CardModeProvider localCwd={socket.currentCwd}>
										<TextSizeProvider localCwd={socket.currentCwd}>
											<HistorySearchQueryProvider>
												<ReadContextContext.Provider value={socket.readContext}>
													<ShowBrowserPromptContext.Provider
														value={socket.showBrowserPrompt}
													>
														{children}
													</ShowBrowserPromptContext.Provider>
												</ReadContextContext.Provider>
											</HistorySearchQueryProvider>
										</TextSizeProvider>
									</CardModeProvider>
								</SessionLaunchContext.Provider>
							</ApiNodeContext.Provider>
						</NodeSelectionContext.Provider>
					</RepoSelectionContext.Provider>
				</SidebarCollapsedContext.Provider>
			</LocalRestartContext.Provider>
		</NodeUpdatesContext.Provider>
	);
}
