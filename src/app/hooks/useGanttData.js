'use client'
import { useState, useEffect, useMemo } from "react";
import { tasksData } from "../data/tasks";
import { buildTaskHierarchy, getDateRange, getMonthsBetween, getUniqueValues } from "../utils/ganttUtils";

export function useGanttData() {
    const [collapsedRows, setCollapsedRows] = useState(new Set());
    const [filters, setFilters] = useState({ taskName: [], projectName: [], status: [] });
    const [searchQuery, setSearchQuery] = useState("");

    const allTasks = tasksData.tasks;
    const summary = tasksData.revisionSummary;

    const filteredTasks = useMemo(() => {
        let tasks = [...allTasks];

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            tasks = tasks.filter(
                (t) =>
                    (t.taskName || t.title || "").toLowerCase().includes(q) ||
                    (t.project?.projectName || "").toLowerCase().includes(q)
            );
        }

        Object.entries(filters).forEach(([key, values]) => {
            if (values.length === 0) return;
            tasks = tasks.filter((task) => {
                let value;
                if (key === "taskName") value = task.taskName || task.title;
                else if (key === "projectName") value = task.project?.projectName;
                else if (key === "status") value = task.status;
                return values.includes(value);
            });
        });

        return tasks;
    }, [allTasks, filters, searchQuery]);

    const hierarchyTasks = useMemo(() => buildTaskHierarchy(filteredTasks), [filteredTasks]);

    const { minDate, maxDate } = useMemo(() => getDateRange(filteredTasks), [filteredTasks]);
    const months = useMemo(() => getMonthsBetween(minDate, maxDate), [minDate, maxDate]);

    const toggleRow = (taskId) => {
        setCollapsedRows((prev) => {
            const next = new Set(prev);
            next.has(taskId) ? next.delete(taskId) : next.add(taskId);
            return next;
        });
    };

    const collapseAll = () => {
        const allIds = new Set(allTasks.filter((t) => t.parentTask === null || !t.parentTask).map((t) => t._id));
        setCollapsedRows(allIds);
    };

    const expandAll = () => setCollapsedRows(new Set());

    const updateFilter = (key, values) => setFilters((prev) => ({ ...prev, [key]: values }));

    const clearAllFilters = () => {
        setFilters({ taskName: [], projectName: [], status: [] });
        setSearchQuery("");
    };

    const filterOptions = useMemo(
        () => ({
            taskName: getUniqueValues(allTasks, "taskName"),
            projectName: getUniqueValues(allTasks, "projectName"),
            status: getUniqueValues(allTasks, "status"),
        }),
        [allTasks]
    );

    const activeFilterCount = Object.values(filters).flat().length;

    return {
        hierarchyTasks,
        filteredTasks,
        allTasks,
        summary,
        collapsedRows,
        toggleRow,
        collapseAll,
        expandAll,
        filters,
        updateFilter,
        clearAllFilters,
        filterOptions,
        activeFilterCount,
        searchQuery,
        setSearchQuery,
        months,
        minDate,
        maxDate,
    };
}