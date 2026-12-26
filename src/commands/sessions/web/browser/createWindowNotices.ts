/** What the user should know about a request's window, handed over once with its reply. */
export function createWindowNotices() {
	const notices = new Map<string, string>();
	return {
		add(id: string, notice: string): void {
			notices.set(id, notice);
		},
		take(id: string): string | undefined {
			const notice = notices.get(id);
			notices.delete(id);
			return notice;
		},
	};
}
