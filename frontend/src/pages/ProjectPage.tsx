import {useContext, useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {ArrowLeft, Folder} from "lucide-react";
import Modal from "../components/Modal";
import EditTaskForm from "../components/EditTaskForm";
import CreateTaskForm from "../components/CreateTaskForm";
import {AuthContext} from "../context/AuthContext";
import {getProjects} from "../services/projectService";
import {getTasks, deleteTask} from "../services/taskService";
import type {Project} from "../types/project";
import {SortOrder, TaskFilter, type Task, type StatusFilter} from "../types/task";
import TaskFilters from "../components/TaskFilters";
import TaskCard from "../components/TaskCard";
import {filterAndSortTasks} from "../utils/taskUtils";


function ProjectPage() {
    const {projectId} = useParams<{ projectId: string }>();
    const auth = useContext(AuthContext);
    const id = Number(projectId);
    const isValidProjectId = Number.isInteger(id) && id > 0;

    const [project, setProject] = useState<Project | null>(null);
    const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(TaskFilter.ALL);
    const [sortOrder, setSortOrder] = useState<SortOrder>(SortOrder.HIGH_TO_LOW);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    async function handleTaskCreated() {
        if (!auth?.token) {
            return;
        }

        try {
            const allTasks = await getTasks(auth.authenticatedRequest);

            setTasks(
                allTasks.filter((task) => task.project_id === id)
            );

            setIsCreateOpen(false);
        } catch {
            setError("Task created, but failed to refresh tasks.");
        }
    }

    function handleEditTask(task: Task) {
        setEditingTask(task);
    }

    function handleDeleteTask(taskId: number) {
        const selectedTask = tasks.find((task) => task.id === taskId);

        if (selectedTask) {
            setTaskToDelete(selectedTask);
        }
    }


    async function handleConfirmDelete() {
        if (!auth?.token || !taskToDelete || isDeleting) {
            return;
        }

        setIsDeleting(true);
        setDeleteError("");

        try {
            await deleteTask(auth.authenticatedRequest, taskToDelete.id);

            setTasks((previousTasks) =>
                previousTasks.filter((task) => task.id !== taskToDelete.id)
            );

            setTaskToDelete(null);
        } catch {
            setDeleteError("Failed to delete task. Please try again.");
        } finally {
            setIsDeleting(false);
        }
    }


    useEffect(() => {
        if (!auth?.token) {
            return;
        }

        if (!isValidProjectId) {
            return;
        }

        Promise.all([
            getProjects(auth.authenticatedRequest),
            getTasks(auth.authenticatedRequest)
        ])
            .then(([projects, allTasks]) => {
                setAvailableProjects(projects);
                const selectedProject = projects.find(
                    (project) => project.id === id
                );

                if (!selectedProject) {
                    setError("Project not found.");
                    return;
                }

                setProject(selectedProject);

                setTasks(
                    allTasks.filter(
                        (task) => task.project_id === id
                    )
                );
            })
            .catch(() => {
                setError("Failed to load project.");
            })
            .finally(() => {
                setIsLoading(false);
            });

    }, [auth?.token, auth?.authenticatedRequest, id, isValidProjectId]);


    const sortedTasks = filterAndSortTasks(
        tasks,
        searchQuery,
        statusFilter,
        sortOrder
    );


    return (
        <main className="min-h-screen bg-app-bg px-4 py-6 text-white sm:px-6 sm:py-8 lg:px-8 lg:py-12">

            <Link
                to="/tasks"
                className="inline-flex items-center gap-2 text-app-muted transition-colors hover:text-app-primary-hover"
            >
                <ArrowLeft size={18} />
                Back to My Tasks
            </Link>

            {!isValidProjectId ? (
                <p className="mt-8 text-rose-400">
                    Invalid project ID.
                </p>
            ) : isLoading ? (
                <p className="mt-8 text-app-muted">
                    Loading project...
                </p>
            ) : error ? (
                <p className="mt-8 text-rose-400">
                    {error}
                </p>
            ) : project && (
                <>
                    <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex items-center gap-3">
                            <Folder size={30} className="text-app-primary-hover" />

                            <h1 className="text-4xl font-bold">
                                {project.name}
                            </h1>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsCreateOpen(true)}
                            className="self-start rounded-xl bg-app-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-app-primary-hover sm:self-auto"
                        >
                            + New Task
                        </button>

                    </div>

                    <p className="mt-4 text-app-muted">
                        {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
                    </p>


                    <TaskFilters
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        statusFilter={statusFilter}
                        onStatusChange={setStatusFilter}
                        sortOrder={sortOrder}
                        onSortChange={setSortOrder}
                    />


                    {tasks.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-dashed border-app-border bg-app-surface p-10 text-center">
                            <h2 className="text-xl font-semibold">
                                No tasks in this project
                            </h2>

                            <p className="mt-3 text-app-muted">
                                Tasks assigned to this project will appear here.
                            </p>
                        </div>
                    ) : sortedTasks.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-dashed border-app-border bg-app-surface p-10 text-center">
                            <h2 className="text-xl font-semibold text-white">
                                No matching tasks found
                            </h2>

                            <p className="mt-3 text-app-muted">
                                Try changing your search query or status filter.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                            {sortedTasks.map((task) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    onEdit={handleEditTask}
                                    onDelete={handleDeleteTask}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            {isCreateOpen && auth?.token && (
                <Modal
                    title="New Task"
                    onClose={() => setIsCreateOpen(false)}
                >
                    <CreateTaskForm
                        authenticatedRequest={auth.authenticatedRequest}
                        projectId={id}
                        onTaskCreated={() => {
                            void handleTaskCreated();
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
                        projects={availableProjects}
                        onCancel={() => setEditingTask(null)}
                        onTaskUpdated={(updatedTask) => {
                            setTasks((previousTasks) =>
                                previousTasks
                                    .map((task) =>
                                        task.id === updatedTask.id ? updatedTask : task
                                    )
                                    .filter((task) => task.project_id === id)
                            );

                            setEditingTask(null);
                        }}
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
                            onClick={() => {
                                setTaskToDelete(null);
                                setDeleteError("");
                            }}
                            disabled={isDeleting}
                            className="flex-1 rounded-xl border border-app-border px-4 py-3 text-app-muted transition-colors hover:bg-app-border/40 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleConfirmDelete()}
                            disabled={isDeleting}
                            className="flex-1 rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isDeleting ? "Deleting..." : "Delete Task"}
                        </button>
                    </div>
                </Modal>
            )}

        </main>
    );
}

export default ProjectPage;
