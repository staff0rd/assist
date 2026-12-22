type GrantItem = {
	name: string;
	detail: string;
	action: string;
	actionLabel: string;
	onAction: () => void;
};

export function grantItem({
	name,
	detail,
	action,
	actionLabel,
	onAction,
}: GrantItem): HTMLLIElement {
	const item = document.createElement("li");
	const code = document.createElement("code");
	code.textContent = name;
	const span = document.createElement("span");
	span.textContent = detail;
	const button = document.createElement("button");
	button.type = "button";
	button.textContent = action;
	button.setAttribute("aria-label", actionLabel);
	button.addEventListener("click", onAction);
	item.append(code, span, button);
	return item;
}
