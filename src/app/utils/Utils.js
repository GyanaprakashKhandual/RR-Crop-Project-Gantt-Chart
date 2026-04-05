export const STATUS_CONFIG = {
    pending: { label: "Pending", color: "#F59E0B", bg: "#FEF3C7", text: "#92400E" },
    "in-progress": { label: "In Progress", color: "#3B82F6", bg: "#DBEAFE", text: "#1E40AF" },
    completed: { label: "Completed", color: "#10B981", bg: "#D1FAE5", text: "#065F46" },
    revised: { label: "Revised", color: "#8B5CF6", bg: "#EDE9FE", text: "#5B21B6" },
};

export const PROJECT_STATUS_CONFIG = {
    active: { label: "Active", color: "#10B981", bg: "#D1FAE5" },
    planned: { label: "Planned", color: "#3B82F6", bg: "#DBEAFE" },
    completed: { label: "Completed", color: "#6B7280", bg: "#F3F4F6" },
};

export function buildTaskHierarchy(tasks) {
    const taskMap = new Map();
    const rootTasks = [];

    tasks.forEach((task) => {
        taskMap.set(task._id, { ...task, children: [] });
    });

    tasks.forEach((task) => {
        const taskNode = taskMap.get(task._id);
        if (task.parentTask && task.parentTask._id) {
            const parent = taskMap.get(task.parentTask._id);
            if (parent) {
                parent.children.push(taskNode);
            } else {
                rootTasks.push(taskNode);
            }
        } else {
            rootTasks.push(taskNode);
        }
    });

    return rootTasks;
}

export function flattenTasks(tasks, collapsedRows, level = 0) {
    const result = [];
    tasks.forEach((task) => {
        result.push({ ...task, level });
        if (task.children && task.children.length > 0 && !collapsedRows.has(task._id)) {
            result.push(...flattenTasks(task.children, collapsedRows, level + 1));
        }
    });
    return result;
}

export function getDateRange(tasks) {
    let minDate = null;
    let maxDate = null;

    tasks.forEach((task) => {
        const start = new Date(task.startDate);
        const end = new Date(task.endDate);
        if (!minDate || start < minDate) minDate = start;
        if (!maxDate || end > maxDate) maxDate = end;
    });

    if (!minDate) minDate = new Date(2025, 0, 1);
    if (!maxDate) maxDate = new Date(2026, 11, 31);

    minDate = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    maxDate = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 0);

    return { minDate, maxDate };
}

export function getMonthsBetween(minDate, maxDate) {
    const months = [];
    const current = new Date(minDate.getFullYear(), minDate.getMonth(), 1);

    while (current <= maxDate) {
        months.push({
            year: current.getFullYear(),
            month: current.getMonth(),
            label: current.toLocaleString("default", { month: "short" }),
            fullLabel: current.toLocaleString("default", { month: "long", year: "numeric" }),
            daysInMonth: new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate(),
        });
        current.setMonth(current.getMonth() + 1);
    }

    return months;
}

export function calculateBarPosition(startDate, endDate, minDate, maxDate) {
    const totalMs = maxDate.getTime() - minDate.getTime();
    const startMs = new Date(startDate).getTime() - minDate.getTime();
    const endMs = new Date(endDate).getTime() - minDate.getTime();

    const left = Math.max(0, (startMs / totalMs) * 100);
    const right = Math.min(100, (endMs / totalMs) * 100);
    const width = Math.max(0.5, right - left);

    return { left, width };
}

export function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export function getUniqueValues(tasks, key) {
    const values = new Set();
    tasks.forEach((task) => {
        let value;
        switch (key) {
            case "taskName":
                value = task.taskName || task.title;
                break;
            case "projectName":
                value = task.project?.projectName;
                break;
            case "status":
                value = task.status;
                break;
            default:
                value = "";
        }
        if (value) values.add(value);
    });
    return Array.from(values).sort();
}