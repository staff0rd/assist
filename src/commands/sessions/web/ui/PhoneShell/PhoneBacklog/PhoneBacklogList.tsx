import Box from "@mui/material/Box";
import { phoneScrollAttr } from "../PhoneNavStack/phoneScrollAttr";
import { useState } from "react";
import type { BacklogFilter } from "../../../../../backlog/web/parseBacklogFilter";
import { useScreenTiming } from "../../clientTimings/useScreenTiming";
import type { SessionSocket } from "../../useSessionSocket";
import { PhoneNavBar } from "../PhoneNavBar";
import { phoneEmptySx } from "../phoneEmptySx";
import { PhoneSearchField } from "../PhoneSearchField";
import { PhoneBacklogSections } from "./PhoneBacklogSections";
import { PhoneRepoSelect } from "./PhoneRepoSelect";
import { PhoneStatusFilter } from "./PhoneStatusFilter";
import { usePhoneBacklogRepos } from "./usePhoneBacklogRepos";
import { usePickedRepo } from "./usePickedRepo";

const bodySx = {
	flex: 1,
	minHeight: 0,
	overflowY: "auto",
	WebkitOverflowScrolling: "touch",
} as const;

export function PhoneBacklogList({ socket }: { socket: SessionSocket }) {
	const repos = usePhoneBacklogRepos(socket);
	const { repo, pick } = usePickedRepo(repos);
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<BacklogFilter>("todo");
	useScreenTiming("backlog-repos", repos !== undefined);

	return (
		<>
			<PhoneNavBar title="Backlog" />
			<PhoneSearchField
				value={query}
				onChange={setQuery}
				placeholder="Filter items"
			/>
			{repos && repos.length > 0 && (
				<PhoneRepoSelect repos={repos} repo={repo} onPick={pick} />
			)}
			{repo && <PhoneStatusFilter value={filter} onChange={setFilter} />}
			<Box sx={bodySx} {...phoneScrollAttr}>
				{repo ? (
					<PhoneBacklogSections
						cwd={repo.cwd}
						filter={filter}
						query={query}
						sessions={socket.sessions}
					/>
				) : (
					<Box sx={phoneEmptySx}>
						{repos ? "No open backlog items" : "Loading…"}
					</Box>
				)}
			</Box>
		</>
	);
}
