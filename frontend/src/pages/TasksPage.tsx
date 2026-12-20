import {useContext, useEffect, useState} from 'react';
import {AuthContext} from "../context/AuthContext.tsx";
import {getTasks, deleteTask} from "../services/taskService.ts";
import {SortOrder, TaskFilter, TaskStatus, type Task, type StatusFilter} from "../types/task.ts";
import TaskCard from "../components/TaskCard";
import TaskFilters from "../components/TaskFilters";
import CreateTaskForm from "../components/CreateTaskForm.tsx";
import EditTaskForm from "../components/EditTaskForm";
import Modal from "../components/Modal";
import {Folder, Plus, Inbox, Pencil, Trash2} from "lucide-react";
import {getProjects, createProject, updateProject, deleteProject} from "../services/projectService";
import type {Project} from "../types/project";
import {Link} from "react-router-dom";
import {filterAndSortTasks} from "../utils/taskUtils";

function TasksPage() {
    const auth = useContext(AuthContext);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isTasksLoading, setIsTasksLoading] = useState(true);
    const [tasksError, setTasksError] = useState("");
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const [statusFilter, setStatusFilter] = useState<StatusFilter>(TaskFilter.ALL);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortOrder, setSortOrder] = useState<SortOrder>(SortOrder.HIGH_TO_LOW);

    const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const [projects, setProjects] = useState<Project[]>([]);
    const [isProjectsLoading, setIsProjectsLoading] = useState(true);
    const [projectsError, setProjectsError] = useState("");

    const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
    const [newProjectName, setNewProjectName] = useState("");
    const [isCreatingProject, setIsCreatingProject] = useState(false);
    const [createProjectError, setCreateProjectError] = useState("");

    const [projectToRename, setProjectToRename] = useState<Project | null>(null);
    const [renameProjectName, setRenameProjectName] = useState("");
    const [isRenamingProject, setIsRenamingProject] = useState(false);
    const [renameProjectError, setRenameProjectError] = useState("");

    const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
    const [isDeletingProject, setIsDeletingProject] = useState(false);
    const [deleteProjectError, setDeleteProjectError] = useState("");

    useEffect(() => {
        if (!auth?.token) {
            return;
        }

        getTasks(auth.authenticatedRequest)
            .then((data) => {
                setTasks(data);
                setTasksError("");
            })
            .catch(() => {
                setTasksError("Failed to load tasks. Please try again.");
            })
            .finally(() => {
                setIsTasksLoading(false);
            });

    }, [auth?.token]);

    useEffect(() => {
        if (!auth?.token) {
            return;
        }

        getProjects(auth.authenticatedRequest)
            .then((data) => {
                setProjects(data);
                setProjectsError("");
            })
            .catch(() => {
                setProjectsError("Failed to load projects.");
            })
            .finally(() => {
                setIsProjectsLoading(false);
            });

    }, [auth?.token]);


    function openRenameProject(project: Project) {
        setProjectToRename(project);
        setRenameProjectName(project.name);
        setRenameProjectError("");
    }


    async function handleDeleteProject() {
        if (!auth?.token || !projectToDelete || isDeletingProject) {
            return;
        }

        const projectId = projectToDelete.id;

        setIsDeletingProject(true);
        setDeleteProjectError("");

        try {
            await deleteProject(auth.authenticatedRequest, projectId);

            setProjects((previousProjects) =>
                previousProjects.filter(
                    (project) => project.id !== projectId
                )
            );

            setTasks((previousTasks) =>
                previousTasks.map((task) =>
                    task.project_id === projectId
                        ? {...task, project_id: null}
                        : task
                )
            );

            setProjectToDelete(null);

        } catch {
            setDeleteProjectError(
                "Failed to delete project. Please try again."
            );
        } finally {
            setIsDeletingProject(false);
        }
    }


    async function handleRenameProject() {
        if (!auth?.token || !projectToRename || isRenamingProject) {
            return;
        }

        const name = renameProjectName.trim();

        if (!name || name.length > 100) {
            setRenameProjectError("Project name must be between 1 and 100 characters.");
            return;
        }

        if (name === projectToRename.name) {
            setProjectToRename(null);
            return;
        }

        setIsRenamingProject(true);
        setRenameProjectError("");

        try {
            const updatedProject = await updateProject(
                auth.authenticatedRequest,
                projectToRename.id,
                {name}
            );

            setProjects((previousProjects) =>
                previousProjects.map((project) =>
                    project.id === updatedProject.id
                        ? updatedProject
                        : project
                )
            );

            setProjectToRename(null);

        } catch {
            setRenameProjectError("Failed to rename project. Please try again.");
        } finally {
            setIsRenamingProject(false);
        }
    }


    async function handleCreateProject() {
        if (!auth?.token || isCreatingProject) {
            return;
        }

        const name = newProjectName.trim();

        if (!name) {
            setCreateProjectError("Project name cannot be empty.");
            return;
        }

        if (name.length > 100) {
            setCreateProjectError("Project name must be at most 100 characters.");
            return;
        }

        setIsCreatingProject(true);
        setCreateProjectError("");

        try {
            const createdProject = await createProject(
                auth.authenticatedRequest,
                {name}
            );

            setProjects((previousProjects) => [
                ...previousProjects,
                createdProject
            ]);

            setNewProjectName("");
            setIsCreateProjectOpen(false);

        } catch {
            setCreateProjectError("Failed to create project. Please try again.");
        } finally {
            setIsCreatingProject(false);
        }
    }

    async function handleTaskCreated() {
        if (!auth?.token) {
            return;
        }

        try {
            const updatedTasks = await getTasks(auth.authenticatedRequest);
            setTasks(updatedTasks);
        } catch {
            setTasksError("Failed to refresh tasks.");
        }
    }


    async function handleDeleteTask(taskId: number) {
        if (!auth?.token || isDeleting) {
            return;
        }

        setIsDeleting(true);
        setDeleteError("");

        try {
            await deleteTask(auth.authenticatedRequest, taskId);

            setTasks((previousTasks) =>
                previousTasks.filter((task) => task.id !== taskId)
            );

            setTaskToDelete(null);

        } catch {
            setDeleteError("Failed to delete task. Please try again.");
        } finally {
            setIsDeleting(false);
        }
    }


    function handleEditTask(task: Task) {
        setEditingTask(task);
    }

    function handleTaskUpdated(updatedTask: Task) {
        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === updatedTask.id ? updatedTask : task
            )
        );

        setEditingTask(null)
    }

    const unassignedTasks = tasks.filter(
        (task) => task.project_id === null
    );

    const sortedTasks = filterAndSortTasks(
        unassignedTasks,
        searchQuery,
        statusFilter,
        sortOrder
    );

    return (
        <main className="min-h-screen bg-app-bg px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8 lg:py-12">

            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-4xl font-bold">
                        My Tasks
                    </h1>

                    <p className="mt-3 text-app-muted">
                        Organize your tasks and projects.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsCreateOpen(true)}
                    className="self-start rounded-xl bg-app-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-app-primary-hover sm:self-auto"
                >
                    + New Task
                </button>

            </div>



            {projectToDelete && (
                <Modal
                    title="Delete Project"
                    onClose={() => {
                        if (!isDeletingProject) {
                            setProjectToDelete(null);
                            setDeleteProjectError("");
                        }
                    }}
                >
                    <p className="text-app-muted">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-white">
                {projectToDelete.name}
            </span>
                        ?
                    </p>

                    <p className="mt-3 text-sm text-app-muted">
                        The project will be deleted, but its tasks will be moved to Unassigned Tasks.
                    </p>

                    {deleteProjectError && (
                        <p role="alert" className="mt-4 text-sm text-rose-400">
                            {deleteProjectError}
                        </p>
                    )}

                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setProjectToDelete(null);
                                setDeleteProjectError("");
                            }}
                            disabled={isDeletingProject}
                            className="flex-1 rounded-xl border border-app-border px-4 py-3 text-app-muted transition-colors hover:bg-app-border/40 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleDeleteProject()}
                            disabled={isDeletingProject}
                            className="flex-1 rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
                        >
                            {isDeletingProject ? "Deleting..." : "Delete Project"}
                        </button>
                    </div>
                </Modal>
            )}


            {projectToRename && (
                <Modal
                    title="Rename Project"
                    onClose={() => {
                        if (!isRenamingProject) {
                            setProjectToRename(null);
                        }
                    }}
                >
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            void handleRenameProject();
                        }}
                    >
                        <label
                            htmlFor="rename-project-name"
                            className="block text-sm font-medium text-app-text"
                        >
                            Project Name
                        </label>

                        <input
                            id="rename-project-name"
                            type="text"
                            value={renameProjectName}
                            onChange={(event) => {
                                setRenameProjectName(event.target.value);
                                setRenameProjectError("");
                            }}
                            maxLength={100}
                            autoFocus
                            disabled={isRenamingProject}
                            className="mt-2 w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-app-text outline-none focus:border-app-primary-hover disabled:opacity-50"
                        />

                        {renameProjectError && (
                            <p role="alert" className="mt-3 text-sm text-rose-400">
                                {renameProjectError}
                            </p>
                        )}

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setProjectToRename(null)}
                                disabled={isRenamingProject}
                                className="flex-1 rounded-xl border border-app-border px-4 py-3 text-app-muted hover:bg-app-border/40 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isRenamingProject || !renameProjectName.trim()}
                                className="flex-1 rounded-xl bg-app-primary px-4 py-3 font-semibold text-white hover:bg-app-primary-hover disabled:opacity-50"
                            >
                                {isRenamingProject ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}


            {isCreateProjectOpen && (
                <Modal
                    title="New Project"
                    onClose={() => {
                        if (!isCreatingProject) {
                            setIsCreateProjectOpen(false);
                        }
                    }}
                >
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            void handleCreateProject();
                        }}
                    >
                        <label
                            htmlFor="project-name"
                            className="block text-sm font-medium text-app-text"
                        >
                            Project Name
                        </label>

                        <input
                            id="project-name"
                            type="text"
                            value={newProjectName}
                            onChange={(event) => {
                                setNewProjectName(event.target.value);
                                setCreateProjectError("");
                            }}
                            maxLength={100}
                            placeholder="e.g. Faculty, Work, Personal"
                            autoFocus
                            disabled={isCreatingProject}
                            className="mt-2 w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-app-text placeholder-slate-500 outline-none transition-colors focus:border-app-primary-hover disabled:opacity-50"
                        />

                        {createProjectError && (
                            <p role="alert" className="mt-3 text-sm text-rose-400">
                                {createProjectError}
                            </p>
                        )}

                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setIsCreateProjectOpen(false)}
                                disabled={isCreatingProject}
                                className="flex-1 rounded-xl border border-app-border px-4 py-3 text-app-muted transition-colors hover:bg-app-border/40 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isCreatingProject || !newProjectName.trim()}
                                className="flex-1 rounded-xl bg-app-primary px-4 py-3 font-semibold text-white transition-colors hover:bg-app-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isCreatingProject ? "Creating..." : "Create Project"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {isCreateOpen && auth?.token && (
                <Modal
                    title="New Task"
                    onClose={() => setIsCreateOpen(false)}
                >
                    <CreateTaskForm
                        authenticatedRequest={auth.authenticatedRequest}
                        onTaskCreated={() => {
                            void handleTaskCreated();
                            setIsCreateOpen(false);
                        }}
                    />
                </Modal>
            )}

            {editingTask && (
                <Modal
                    title="Edit Task"
                    onClose={() => setEditingTask(null)}
                >
                    <EditTaskForm
                        key={editingTask.id}
                        task={editingTask}
                        projects={projects}
                        onCancel={() => setEditingTask(null)}
                        onTaskUpdated={handleTaskUpdated}
                    />
                </Modal>
            )}

            {taskToDelete && (
                <Modal
                    title="Delete Task"
                    onClose={() => {
                        if (!isDeleting) {
                            setTaskToDelete(null);
                            setDeleteError("");
                        }
                    }}
                >
                    <p className="text-app-muted">
                        Are you sure you want to delete{" "}
                        <span className="font-semibold text-white">
                {taskToDelete.title}
            </span>
                        ?
                    </p>

                    <p className="mt-3 text-sm text-app-muted">
                        This action cannot be undone.
                    </p>

                    {deleteError && (
                        <p role="alert" className="mt-4 text-sm text-rose-400">
                            {deleteError}
                        </p>
                    )}

                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() =>{
                                setTaskToDelete(null);
                                setDeleteError("");
                            }}
                            disabled={isDeleting}
                            className="flex-1 rounded-xl border border-app-border px-4 py-3 text-app-muted transition-colors hover:bg-app-border/40 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleDeleteTask(taskToDelete.id)}
                            disabled={isDeleting}
                            className="flex-1 rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isDeleting ? "Deleting..." : "Delete Task"}
                        </button>
                    </div>
                </Modal>
            )}

            <div className="mt-10 flex items-center gap-3">
                <Inbox size={24} className="shrink-0 text-indigo-400" />

                <h2 className="text-2xl font-bold text-white">
                    Unassigned Tasks
                </h2>

                <span className="text-sm text-app-muted">
                    {unassignedTasks.length} tasks
                </span>
            </div>


            <TaskFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                sortOrder={sortOrder}
                onSortChange={setSortOrder}
            />


            {isTasksLoading ? (
                <p className="mt-8 text-app-muted">
                    Loading tasks...
                </p>
            ) : tasksError ? (
                <p className="mt-8 text-red-400">
                    {tasksError}
                </p>
            ) : unassignedTasks.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-app-border bg-app-surface p-10 text-center">
                    <h3 className="text-xl font-semibold text-white">
                        No unassigned tasks
                    </h3>

                    <p className="mt-3 text-sm text-app-muted">
                        All your tasks are organized into projects, or you haven't created any tasks yet.
                    </p>
                </div>

            ) : sortedTasks.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-app-border bg-app-surface p-10 text-center">
                    <h3 className="text-xl font-semibold text-white">
                        No matching tasks found
                    </h3>

                    <p className="mt-3 text-sm text-app-muted">
                        Try changing your search query or status filter.
                    </p>
                </div>
            ) : (
                <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                    {sortedTasks.map((task) => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onDelete={() => setTaskToDelete(task)}
                            onEdit={handleEditTask}
                        />
                    ))}
                </div>
            )}

            <section className="mt-12 border-t border-app-border pt-8">

                <div className="flex items-center justify-between gap-4">

                    <div className="flex items-center gap-3">
                        <Folder size={24} className="text-app-accent" />

                        <h2 className="text-2xl font-bold text-white">
                            Projects
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setNewProjectName("");
                            setCreateProjectError("");
                            setIsCreateProjectOpen(true);
                        }}
                        className="flex items-center gap-2 rounded-xl bg-app-primary px-4 py-3 font-semibold text-white transition-colors hover:bg-app-primary-hover"
                    >
                        <Plus size={18} />
                        New Project
                    </button>

                </div>

                {isProjectsLoading ? (
                    <p className="mt-6 text-app-muted">
                        Loading projects...
                    </p>
                ) : projectsError ? (
                    <p className="mt-6 text-rose-400">
                        {projectsError}
                    </p>
                ) : projects.length === 0 ? (
                    <p className="mt-6 text-app-muted">
                        No projects yet. Create your first project.
                    </p>
                ) : (
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                        {projects.map((project) => {

                            const projectTasks = tasks.filter(
                                (task) => task.project_id === project.id
                            );

                            const completedTasks = projectTasks.filter(
                                (task) => task.status === TaskStatus.COMPLETED
                            ).length;

                            const progress = projectTasks.length === 0
                                ? 0
                                : Math.round((completedTasks / projectTasks.length) * 100);


                            return (
                                <div
                                    key={project.id}
                                    className="rounded-2xl border border-app-border bg-app-surface p-5 transition-colors hover:border-app-primary-hover"
                                >
                                    <div className="flex items-start justify-between gap-3">

                                        <Link
                                            to={`/tasks/projects/${project.id}`}
                                            className="block min-w-0 flex-1 rounded-lg"
                                        >
                                            <Folder
                                                size={24}
                                                className="mb-4 text-app-primary-hover"
                                            />

                                            <h3 className="font-semibold text-white">
                                                {project.name}
                                            </h3>

                                            <p className="mt-2 text-sm text-app-muted">
                                                {projectTasks.length} {projectTasks.length === 1 ? "task" : "tasks"}
                                            </p>
                                        </Link>


                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openRenameProject(project)}
                                                aria-label={`Rename ${project.name}`}
                                                title="Rename project"
                                                className="rounded-lg p-2 text-app-muted transition-colors hover:bg-app-border/40 hover:text-app-primary-hover"
                                            >
                                                <Pencil size={18} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setProjectToDelete(project);
                                                    setDeleteProjectError("");
                                                }}
                                                aria-label={`Delete ${project.name}`}
                                                title="Delete project"
                                                className="rounded-lg p-2 text-app-muted transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>

                                    </div>


                                    <div className="mt-5">
                                        <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-app-muted">
            Progress
        </span>

                                            <span className="text-xs font-semibold text-app-accent">
            {progress}%
        </span>
                                        </div>

                                        <div
                                            role="progressbar"
                                            aria-label={`${project.name} completion progress`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={progress}
                                            className="h-2 overflow-hidden rounded-full bg-app-border"
                                        >
                                            <div
                                                className="h-full rounded-full bg-app-accent transition-all duration-300"
                                                style={{width: `${progress}%`}}
                                            />
                                        </div>
                                    </div>


                                </div>
                            );

                        })}
                    </div>
                )}
            </section>
        </main>
    );
}

export default TasksPage;