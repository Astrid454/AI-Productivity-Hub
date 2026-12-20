import {useState} from "react";
import {ChevronDown, Check } from "lucide-react";
import {TaskStatus, SortOrder, TaskFilter, type StatusFilter} from "../types/task";

interface TaskFiltersProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;

    statusFilter: StatusFilter;
    onStatusChange: (value: StatusFilter) => void;

    sortOrder: SortOrder;
    onSortChange: (value: SortOrder) => void;
}

const statusOptions: { label: string; value: StatusFilter }[] = [
    { label: "All", value: TaskFilter.ALL },
    { label: "Pending", value: TaskStatus.PENDING },
    { label: "In Progress", value: TaskStatus.IN_PROGRESS },
    { label: "Completed", value: TaskStatus.COMPLETED }
];

const sortOptions: { label: string; value: SortOrder }[] = [
    { label: "High → Low", value: SortOrder.HIGH_TO_LOW },
    { label: "Low → High", value: SortOrder.LOW_TO_HIGH }
];

function TaskFilters({
                         searchQuery,
                         onSearchChange,
                         statusFilter,
                         onStatusChange,
                         sortOrder,
                         onSortChange
                     }: TaskFiltersProps) {

    const [isSortOpen, setIsSortOpen] = useState(false);

    return (
        <>
            <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div className="w-full md:max-w-md">
                    <input
                        type="text"
                        placeholder="Search tasks by title..."
                        value={searchQuery}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        className="w-full rounded-xl border border-app-border bg-app-input px-4 py-3 text-app-text placeholder-slate-500 outline-none transition-colors focus:border-app-primary-hover"
                    />
                </div>


                <div className="flex items-center gap-3">
                    <span className="text-sm text-app-muted">
                        Sort by priority
                    </span>

                    <div className="relative">
                        <button
                            type="button"
                            aria-label="Sort by priority"
                            aria-expanded={isSortOpen}
                            aria-haspopup="true"
                            onClick={() => setIsSortOpen(!isSortOpen)}
                            className="flex w-44 items-center justify-between rounded-xl border border-app-border bg-app-input px-4 py-3 text-app-text transition-colors hover:border-app-primary-hover"
                        >
                            {sortOrder === SortOrder.HIGH_TO_LOW
                                ? "High → Low"
                                : "Low → High"}

                            <ChevronDown
                                size={18}
                                className={`transition-transform ${
                                    isSortOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {isSortOpen && (
                            <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-app-border bg-app-surface p-1 shadow-xl">
                                {sortOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => {
                                            onSortChange(option.value);
                                            setIsSortOpen(false);
                                        }}
                                        className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition-colors ${
                                            sortOrder === option.value
                                                ? "bg-app-primary/20 text-app-primary-hover"
                                                : "text-app-text hover:bg-white/5"
                                        }`}
                                    >
                                        {option.label}

                                        {sortOrder === option.value && (
                                            <Check size={16} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>


            <div className="mt-8 flex flex-wrap gap-3">
                {statusOptions.map((filter) => (
                    <button
                        key={filter.value}
                        type="button"
                        onClick={() => onStatusChange(filter.value)}
                        className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                            statusFilter === filter.value
                                ? "bg-app-primary text-white"
                                : "border border-app-border bg-app-surface text-app-muted hover:bg-app-border/40"
                        }`}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>
        </>
    );
}

export default TaskFilters;
