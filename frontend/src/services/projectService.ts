import type {Project, ProjectCreate, ProjectUpdate} from "../types/project";
import type {AuthenticatedRequest} from "./apiClient";
import { API_BASE_URL } from "../config/api";

const PROJECTS_URL = `${API_BASE_URL}/projects`;

export async function getProjects(
    authenticatedRequest: AuthenticatedRequest
): Promise<Project[]> {
    const response = await authenticatedRequest(
        PROJECTS_URL,
        {
            method: "GET"
        }
    );

    if (!response.ok) {
        throw new Error("Failed to fetch projects");
    }

    return response.json();
}


export async function createProject(
    authenticatedRequest: AuthenticatedRequest,
    project: ProjectCreate
): Promise<Project> {
    const response = await authenticatedRequest(
        PROJECTS_URL,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(project)
        }
    );

    if (!response.ok) {
        throw new Error("Failed to create project");
    }

    return response.json();
}


export async function updateProject(
    authenticatedRequest: AuthenticatedRequest,
    projectId: number,
    updates: ProjectUpdate
): Promise<Project> {
    const response = await authenticatedRequest(
        `${PROJECTS_URL}/${projectId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updates)
        }
    );

    if (!response.ok) {
        throw new Error("Failed to update project");
    }

    return response.json();
}


export async function deleteProject(
    authenticatedRequest: AuthenticatedRequest,
    projectId: number
): Promise<void> {
    const response = await authenticatedRequest(
        `${PROJECTS_URL}/${projectId}`,
        {
            method: "DELETE"
        }
    );

    if (!response.ok) {
        throw new Error("Failed to delete project");
    }
}