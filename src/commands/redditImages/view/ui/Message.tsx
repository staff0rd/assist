import type { ReactNode } from "react";

export function Message({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<div className="message">
			<h2>{title}</h2>
			<p>{children}</p>
		</div>
	);
}
