export const Priority = {
    LOW: "low",
    MEDIUM: "medium",
    HIGH: "high"
} as const;

export type Priority = typeof Priority[keyof typeof Priority];

export const TaskStatus = {
    PENDING: "pending",
    IN_PROGRESS: "in_progress",
    COMPLETED: "completed"
} as const;

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

export const SortOrder = {
    HIGH_TO_LOW: "high-to-low",
    LOW_TO_HIGH: "low-to-high"
} as const;

export type SortOrder =
    typeof SortOrder[keyof typeof SortOrder];


export const TaskFilter = {
    ALL: "all"
} as const;

export type StatusFilter =
    typeof TaskFilter.ALL | TaskStatus;

export interface Task {
    id: number;
    title: string;
    description: string | null;
    priority: Priority;
    status: TaskStatus;
    project_id: number | null;
}

export interface TaskCreate {
    title: string;
    description: string;
    priority: Priority;
    project_id?: number | null;
}

export interface TaskUpdate {
    title?: string;
    description?: string;
    priority?: Priority;
    status?: TaskStatus;
    project_id?: number | null;
}