import { createReplyRegistry } from "./createReplyRegistry";

export const dequeueReplies = createReplyRegistry<boolean>("dequeue", false);
