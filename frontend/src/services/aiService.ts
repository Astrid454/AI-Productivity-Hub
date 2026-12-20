import type {AITaskExtractionResponse} from "../types/ai.ts";
import type {AuthenticatedRequest} from "./apiClient";
import { API_BASE_URL } from "../config/api";

const AI_URL = `${API_BASE_URL}/ai`;

export async function extractTasks(
    authenticatedRequest: AuthenticatedRequest,
    text: string
): Promise<AITaskExtractionResponse> {

    const response = await authenticatedRequest(
        `${AI_URL}/extract-tasks`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({text})
        }
    );

    if(!response.ok) {
        throw new Error("Failed to extract tasks. Please try again.");
    }

    return response.json();
}