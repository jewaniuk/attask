/** One issue on board #4 with its field values flattened. */
export interface BoardItem {
	/** project item id, needed when editing fields */
	id: string;
	number: number;
	title: string;
	url: string;
	/** false once the issue is closed */
	open: boolean;
	/** true when the issue has the `project` label */
	isProject: boolean;
	/** issue number of the parent project, null for projects and inbox tasks */
	parent: number | null;
	status: string | null;
	category: string | null;
	priority: string | null;
	kind: string | null;
	effort: string | null;
	/** YYYY-MM-DD */
	due: string | null;
	/** when the project item last changed (any field, ISO 8601), to sort `doing` tasks by recency */
	updatedAt: string;
	/** true while any issue this one is blocked by is still open */
	blocked: boolean;
}

/** True for an inbox task: an open issue with no parent that is not a project. Inbox tasks have no Status until an agent triages them. */
export function isInbox(item: BoardItem): boolean {
	return item.open && item.parent === null && !item.isProject;
}

/** An issue's body and comments, as HTML rendered (and sanitized) by GitHub. */
export interface ItemDetail {
	bodyHtml: string;
	comments: { createdAt: string; bodyHtml: string }[];
}

/** Priorities a project may have, highest first. */
export const PRIORITIES: string[] = ['!!!', '!!', '!', '-'];

/** Position of a priority in `PRIORITIES`, highest first; items without one go last. */
export function priorityRank(priority: string | null): number {
	const at = priority === null ? -1 : PRIORITIES.indexOf(priority);
	return at === -1 ? PRIORITIES.length : at;
}

/** Efforts a task may have, smallest first. */
export const EFFORTS: string[] = ['15m', '1h', 'half-day', 'multi-day'];

/** Statuses a project may have. */
export const PROJECT_STATUSES: string[] = ['backlog', 'doing', 'waiting', 'done'];

/** Statuses a task may have. */
export const TASK_STATUSES: string[] = ['backlog', 'next', 'doing', 'waiting', 'done'];

/** Statuses that pause a task or, for a project, pause its tasks. */
export const PAUSED_STATUSES: string[] = ['backlog', 'waiting'];

/**
 * The statuses an item may be set to, given the board rules: a project takes any project status; a task with no parent takes none, since an agent triages it; a task of a paused project can only match it or be done; any other task takes any task status.
 *
 * Args:
 * 	item: The item to change.
 * 	items: The whole board, to find the item's parent project.
 */
export function allowedStatuses(item: BoardItem, items: BoardItem[]): string[] {
	if (item.isProject) return PROJECT_STATUSES;
	if (item.parent === null) return [];
	const parent = items.find((i) => i.isProject && i.number === item.parent);
	if (parent?.status && PAUSED_STATUSES.includes(parent.status)) return [parent.status, 'done'];
	return TASK_STATUSES;
}
