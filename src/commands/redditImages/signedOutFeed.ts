import type { pageEvidence } from "./pageEvidence";

const uncertain = new Set([
	"captcha",
	"security check",
	"security verification",
	"log out",
	"sign out",
]);

export function signedOutFeed(
	evidence: ReturnType<typeof pageEvidence>,
	labels: string[],
) {
	return (
		evidence.loginButton &&
		evidence.pool === "logged-out" &&
		!labels.some((label) => uncertain.has(label))
	);
}
