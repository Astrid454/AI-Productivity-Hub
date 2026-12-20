import type {Task, TaskCreate, TaskUpdate} from "../types/task.ts";
import type {AuthenticatedRequest} from "./apiClient";
import { API_BASE_URL } from "../config/api";

const TASKS_URL = `${API_BASE_URL}/tasks`;
const TASKS_PAGE_SIZE = 100;

export async function getTasks(
    authenticatedRequest: AuthenticatedRequest
): Promise<Task[]> {
    const allTasks: Task[] = [];
    let offset = 0;

    while (true) {
        const response = await authenticatedRequest(
            `${TASKS_URL}?limit=${TASKS_PAGE_SIZE}&offset=${offset}`,
            {
                method: "GET"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const page: Task[] = await response.json();

        allTasks.push(...page);

        if (page.length < TASKS_PAGE_SIZE) {
            break;
        }

        offset += TASKS_PAGE_SIZE;
    }

    return allTasks;
}


export async function createTask(
    authenticatedRequest: AuthenticatedRequest,
    task: TaskCreate
): Promise<Task> {
    const response = await authenticatedRequest(
        TASKS_URL,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(task)
        }
    );

    if(!response.ok) {
        throw new Error("Failed to create task");
    }

    return response.json();
}

export async function deleteTask(
    authenticatedRequest: AuthenticatedRequest,
    taskId: number
): Promise<void> {

    const response = await authenticatedRequest(
        `${TASKS_URL}/${taskId}`,
        {
            method: "DELETE"
        }
    );

    if(!response.ok) {
        throw new Error("Failed to delete task");
    }
}

export async function updateTask(
    authenticatedRequest: AuthenticatedRequest,
    taskId: number,
    updates: TaskUpdate
): Promise<Task> {

    const response = await authenticatedRequest(
        `${TASKS_URL}/${taskId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updates)
        }
    );

    if(!response.ok) {
        throw new Error("Failed to update task");
    }

    return response.json();
}