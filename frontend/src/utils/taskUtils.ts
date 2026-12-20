import {Priority, SortOrder, TaskFilter, type Task, type StatusFilter} from "../types/task";

const priorityOrder: Record<Priority, number> = {
    [Priority.LOW]: 1,
    [Priority.MEDIUM]: 2,
    [Priority.HIGH]: 3
};

export function filterAndSortTasks(
    tasks: Task[],
    searchQuery: string,
    statusFilter: StatusFilter,
    sortOrder: SortOrder
): Task[] {

    const normalizedQuery = searchQuery
        .toLowerCase()
        .replace(/\s+/g, "");

    const filteredTasks = tasks.filter((task) => {
        const matchesStatus =
            statusFilter === TaskFilter.ALL ||
            task.status === statusFilter;

        const normalizedTitle = task.title
            .toLowerCase()
            .replace(/\s+/g, "");

        const matchesSearch =
            normalizedTitle.includes(normalizedQuery);

        return matchesStatus && matchesSearch;
    });

    return filteredTasks.sort((a, b) => {
        if (sortOrder === SortOrder.HIGH_TO_LOW) {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }

        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}
