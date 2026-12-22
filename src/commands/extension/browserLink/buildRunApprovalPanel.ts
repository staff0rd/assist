import { assistIcon } from "../sendToAssist/assistIcon";
import { runApprovalPanelCss } from "./runApprovalPanelCss";

export function buildRunApprovalPanel(code: string, siteHost: string) {
	const host = document.createElement("div");
	host.setAttribute("data-assist-run-approval", "");
	const shadow = host.attachShadow({ mode: "closed" });
	shadow.innerHTML = `<style>${runApprovalPanelCss}</style>
<div class="panel" role="dialog" aria-label="assist script approval">
	<strong class="title">assist wants to run this script on this page</strong>
	<pre></pre>
	<p></p>
	<div class="actions">
		<span class="countdown"></span>
		<button type="button" class="dismiss">Dismiss</button>
		<button type="button" class="allow">Allow for 1 hour</button>
		<button type="button" class="run">Run</button>
	</div>
</div>`;
	(shadow.querySelector("pre") as HTMLElement).textContent = code;
	(shadow.querySelector("p") as HTMLElement).textContent =
		`Allowing for 1 hour runs later scripts on ${siteHost} without showing them to you.`;
	const icon = assistIcon();
	if (icon) shadow.querySelector(".title")?.prepend(icon);
	return {
		host,
		countdown: shadow.querySelector(".countdown") as HTMLElement,
		run: shadow.querySelector("button.run") as HTMLButtonElement,
		allow: shadow.querySelector("button.allow") as HTMLButtonElement,
		dismiss: shadow.querySelector("button.dismiss") as HTMLButtonElement,
	};
}
