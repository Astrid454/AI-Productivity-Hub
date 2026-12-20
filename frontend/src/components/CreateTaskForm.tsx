import { useEffect, useState, type SubmitEvent } from "react";
import { Priority, type TaskCreate } from "../types/task.ts";
import { createTask } from "../services/taskService.ts";
import { getProjects } from "../services/projectService.ts";
import type { Project } from "../types/project";
import type { AuthenticatedRequest } from "../services/apiClient";


interface CreateTaskFormProps {
    authenticatedRequest: AuthenticatedRequest;
    onTaskCreated: () => void;
    projectId?: number;
}

function CreateTaskForm({authenticatedRequest, onTaskCreated, projectId}: CreateTaskFormProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
        projectId ?? null
    );
    const [isLoadingProjects, setIsLoadingProjects] = useState(false);
    const [projectsError, setProjectsError] = useState("");



    useEffect(() => {
        if (projectId !== undefined) {
            return;
        }

        let cancelled = false;

        async function loadProjects() {
            setIsLoadingProjects(true);
            setProjectsError("");

            try {
                const data = await getProjects(authenticatedRequest);

                if (!cancelled) {
                    setProjects(data);
                }
            } catch {
                if (!cancelled) {
                    setProjectsError("Failed to load projects.");
                }
            } finally {
                if (!cancelled) {
                    setIsLoadingProjects(false);
                }
            }
        }

        void loadProjects();

        return () => {
            cancelled = true;
        };
    }, [authenticatedRequest, projectId]);


    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        setIsLoading(true);
        setError("");

        try {
            const taskData: TaskCreate = {
                title: title.trim(),
                description,
                priority,
                project_id: projectId ?? selectedProjectId
            };

            await createTask(authenticatedRequest, taskData);

            setTitle("");
            setDescription("");
            setPriority(Priority.MEDIUM);

            onTaskCreated();
        } catch {
            setError("Failed to create task. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div>
            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label htmlFor="task-title" className="block text-sm text-app-muted">
                        Title
                    </label>

                    <input
                        id="task-title"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Enter task title"
                        maxLength={100}
                        required
                        className="mt-2 w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-white outline-none focus:border-app-primary-hover"
                    />
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm text-app-muted">
                        Description
                    </label>

                    <textarea
                        id="description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Describe your task..."
                        maxLength={500}
                        className="mt-2 w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-white outline-none focus:border-app-primary-hover"
                    />
                </div>

                <div>
                    <label htmlFor="task-priority" className="block text-sm text-app-muted">
                        Priority
                    </label>

                    <select
                        id="task-priority"
                        value={priority}
                        onChange={(event) => setPriority(event.target.value as Priority)}
                        className="mt-2 w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-white outline-none focus:border-app-primary-hover"
                    >
                        <option value={Priority.LOW}>
                            Low
                        </option>
                        <option value={Priority.MEDIUM}>
                            Medium
                        </option>
                        <option value={Priority.HIGH}>
                            High
                        </option>
                    </select>
                </div>



                {projectId === undefined && (
                    <div>
                        <label
                            htmlFor="task-project"
                            className="block text-sm text-app-muted"
                        >
                            Project
                        </label>

                        <select
                            id="task-project"
                            value={selectedProjectId ?? ""}
                            onChange={(event) =>
                                setSelectedProjectId(
                                    event.target.value === ""
                                        ? null
                                        : Number(event.target.value)
                                )
                            }
                            disabled={isLoadingProjects || !!projectsError}
                            className="mt-2 w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-white outline-none focus:border-app-primary-hover"
                        >
                            <option value="">Unassigned Tasks</option>

                            {projects.map((project) => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>

                        {projectsError && (
                            <p className="mt-2 text-sm text-rose-400">
                                {projectsError}
                            </p>
                        )}
                    </div>
                )}



                {error && (
                    <p className="text-sm text-rose-400">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={
                        isLoading ||
                        !title.trim() ||
                        (projectId === undefined && (isLoadingProjects || !!projectsError))
                    }
                    className="w-full rounded-xl bg-app-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-app-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading ? "Creating task..." : "Create Task"}
                </button>

            </form>
        </div>
    )
}

export default CreateTaskForm;