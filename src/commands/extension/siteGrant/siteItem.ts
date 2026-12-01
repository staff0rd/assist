export function siteItem(
	domain: string,
	time: number | undefined,
	remove: () => void,
): HTMLLIElement {
	const item = document.createElement("li");
	const name = document.createElement("code");
	name.textContent = domain;
	const when = document.createElement("span");
	when.textContent = allowedOn(time);
	const button = document.createElement("button");
	button.type = "button";
	button.textContent = "Remove";
	button.setAttribute("aria-label", `Remove ${domain}`);
	button.addEventListener("click", remove);
	item.append(name, when, button);
	return item;
}

function allowedOn(time: number | undefined): string {
	if (time === undefined) return "";
	const date = new Date(time).toLocaleDateString(undefined, {
		day: "numeric",
		month: "short",
	});
	return `Allowed ${date}`;
}
