import { promptIssueRef } from "../shared/promptIssueRef";
import { promptPrNumber } from "../shared/promptPrNumber";
import { promptSessionType } from "../shared/promptSessionType";
import type { Session, SessionInfo } from "./createSession";
import { sessionPreviewInfo } from "./sessionPreviewInfo";
import { sessionRepoGroup } from "./sessionRepoGroup";
import { toSessionRunInfo } from "./toSessionRunInfo";
import { toSessionViewInfo } from "./toSessionViewInfo";
import { toSessionSettingsInfo } from "./toSessionSettingsInfo";
import { joinRefusal } from "./worktree/joinRefusal";

export function toSessionInfo(session: Session): SessionInfo {
	const {
		id,
		name,
		title,
		generatedTitle,
		subtitle,
		commandType,
		harness,
		cwd,
		launchedFrom,
		claudeSessionId,
		harnessSessionId,
		restored,
		design,
		verifying,
		browserPrompt,
		seeding,
		seedingInstall,
		highLevelReviewHead,
		resumedOverPreviews,
		undurable,
	} = session;
	return {
		...toSessionRunInfo(session),
		...toSessionViewInfo(session),
		...toSessionSettingsInfo(session),
		id,
		name,
		title,
		generatedTitle,
		subtitle,
		commandType,
		harness,
		cwd,
		launchedFrom,
		claudeSessionId,
		harnessSessionId,
		repoGroup: sessionRepoGroup(session),
		restored,
		design,
		verifying,
		browserPrompt,
		seeding,
		seedingInstall,
		...sessionPreviewInfo(session),
		highLevelReviewHead,
		resumedOverPreviews,
		undurable,
		promptIssue: promptIssueRef(session.initialPrompt),
		promptPr: promptPrNumber(session.initialPrompt),
		promptType: promptSessionType(session.initialPrompt),
		joinable: joinRefusal(session) === undefined,
	};
}
