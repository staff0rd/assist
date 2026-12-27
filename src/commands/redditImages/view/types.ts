export type ViewerImage = {
	file: string;
	width: number;
	height: number;
	postUrl: string;
	postTitle: string;
	/** No read has returned it yet. */
	unread: boolean;
};
