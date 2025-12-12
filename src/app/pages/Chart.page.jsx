'use client'
import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";

const GanttChart = () => {
    const [data, setData] = useState(null);
    const [filteredTasks, setFilteredTasks] = useState([]);
    const [collapsedRows, setCollapsedRows] = useState(new Set());
    const [activeFilter, setActiveFilter] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [hoveredTask, setHoveredTask] = useState(null);
    const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
    const [filters, setFilters] = useState({
        taskName: [],
        projectName: [],
        startDate: [],
        status: [],
        duration: [],
    });
    const searchInputRef = useRef(null);
    const dropdownRef = useRef(null);

    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const statusColors = {
        pending: "bg-amber-400",
        "in-progress": "bg-blue-500",
        completed: "bg-green-500",
        revised: "bg-purple-500",
    };

    useEffect(() => {
        fetch("/api.data.json")
            .then((res) => res.json())
            .then((jsonData) => {
                setData(jsonData);
                buildTaskHierarchy(jsonData.tasks);
            })
            .catch((err) => console.error("Error loading data:", err));
    }, []);

    useEffect(() => {
        if (activeFilter && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [activeFilter]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setActiveFilter(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const buildTaskHierarchy = (tasks) => {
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

        setFilteredTasks(rootTasks);
    };

    const applyFilters = () => {
        if (!data) return;

        let filtered = [...data.tasks];

        Object.keys(filters).forEach((key) => {
            if (filters[key].length > 0) {
                filtered = filtered.filter((task) => {
                    let value;
                    switch (key) {
                        case "taskName":
                            value = task.taskName || task.title;
                            break;
                        case "projectName":
                            value = task.project?.projectName;
                            break;
                        case "startDate":
                            value = new Date(task.startDate).toLocaleDateString();
                            break;
                        case "status":
                            value = task.status;
                            break;
                        case "duration":
                            value = task.duration?.toString();
                            break;
                        default:
                            value = "";
                    }
                    return filters[key].includes(value);
                });
            }
        });

        buildTaskHierarchy(filtered);
    };

    useEffect(() => {
        applyFilters();
    }, [filters, data]);

    const toggleRow = (taskId) => {
        const newCollapsed = new Set(collapsedRows);
        if (newCollapsed.has(taskId)) {
            newCollapsed.delete(taskId);
        } else {
            newCollapsed.add(taskId);
        }
        setCollapsedRows(newCollapsed);
    };

    const getUniqueValues = (key) => {
        if (!data) return [];
        const values = new Set();
        data.tasks.forEach((task) => {
            let value;
            switch (key) {
                case "taskName":
                    value = task.taskName || task.title;
                    break;
                case "projectName":
                    value = task.project?.projectName;
                    break;
                case "startDate":
                    value = new Date(task.startDate).toLocaleDateString();
                    break;
                case "status":
                    value = task.status;
                    break;
                case "duration":
                    value = task.duration?.toString();
                    break;
                default:
                    value = "";
            }
            if (value) values.add(value);
        });
        return Array.from(values).sort();
    };

    const handleFilterToggle = (key, value) => {
        setFilters((prev) => {
            const current = prev[key];
            const updated = current.includes(value)
                ? current.filter((v) => v !== value)
                : [...current, value];
            return { ...prev, [key]: updated };
        });
    };

    const clearFilter = (key) => {
        setFilters((prev) => ({ ...prev, [key]: [] }));
    };

    const selectAll = (key) => {
        const allValues = getUniqueValues(key);
        setFilters((prev) => ({ ...prev, [key]: allValues }));
    };

    const FilterDropdown = ({ columnKey, title }) => {
        const values = getUniqueValues(columnKey);
        const filtered = values.filter((v) =>
            v.toLowerCase().includes(searchTerm.toLowerCase())
        );
        const allValues = getUniqueValues(columnKey);
        const allSelected = filters[columnKey].length === allValues.length && filters[columnKey].length > 0;

        return (
            <div
                ref={dropdownRef}
                className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden"
            >
                <div className="p-3 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder={`Search ${title.toLowerCase()}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                        />
                    </div>
                </div>

                <div className="max-h-80 overflow-y-auto p-2">
                    <label className="flex items-center px-3 py-3 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors border-b border-gray-100 mb-1">
                        <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={() => allSelected ? clearFilter(columnKey) : selectAll(columnKey)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="ml-3 text-sm font-bold text-gray-800">All</span>
                    </label>

                    {filtered.length > 0 ? (
                        filtered.map((value) => (
                            <label
                                key={value}
                                className="flex items-center px-3 py-2.5 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors"
                            >
                                <input
                                    type="checkbox"
                                    checked={filters[columnKey].includes(value)}
                                    onChange={() => handleFilterToggle(columnKey, value)}
                                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                />
                                <span className="ml-3 text-sm text-gray-700 truncate">{value}</span>
                            </label>
                        ))
                    ) : (
                        <div className="px-3 py-8 text-sm text-gray-500 text-center">No results found</div>
                    )}
                </div>

                {filters[columnKey].length > 0 && (
                    <div className="p-2 border-t border-gray-200 bg-gray-50">
                        <button
                            onClick={() => clearFilter(columnKey)}
                            className="w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                        >
                            Clear filter
                        </button>
                    </div>
                )}
            </div>
        );
    };

    const calculateGanttPosition = (startDate, duration) => {
        const start = new Date(startDate);
        const year = start.getFullYear();
        const month = start.getMonth();

        const yearStart = new Date(year, 0, 1);
        const dayOfYear = Math.floor((start - yearStart) / (1000 * 60 * 60 * 24));
        const daysInYear = 365;

        const left = (dayOfYear / daysInYear) * 100;
        const width = (duration / daysInYear) * 100;

        return { left: `${left}%`, width: `${width}%`, month };
    };

    const renderTask = (task, level = 0) => {
        const isCollapsed = collapsedRows.has(task._id);
        const hasChildren = task.children && task.children.length > 0;
        const taskName = task.taskName || task.title || "Untitled";
        const projectName = task.project?.projectName || "No Project";
        const startDate = new Date(task.startDate).toLocaleDateString();
        const status = task.status || "pending";
        const duration = task.duration || 0;

        const ganttPos = calculateGanttPosition(task.startDate, duration);

        return (
            <React.Fragment key={task._id}>
                <div className="grid gap-0" style={{ gridTemplateColumns: "350px 200px 120px 100px 120px repeat(12, 100px)" }}>
                    <div className="flex items-center px-4 py-3 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors" style={{ paddingLeft: `${level * 24 + 16}px` }}>
                        {hasChildren && (
                            <button
                                onClick={() => toggleRow(task._id)}
                                className="p-1 hover:bg-gray-200 rounded mr-2"
                            >
                                {isCollapsed ? (
                                    <ChevronRight className="w-4 h-4 text-gray-600" />
                                ) : (
                                    <ChevronDown className="w-4 h-4 text-gray-600" />
                                )}
                            </button>
                        )}
                        <span className="text-sm text-gray-800 font-medium truncate cursor-help hover:text-blue-600 transition-colors" title={taskName}>
                            {taskName}
                        </span>
                    </div>

                    <div className="flex items-center px-4 py-3 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors group relative">
                        <span className="text-sm text-gray-700 truncate cursor-help hover:text-blue-600 transition-colors" title={projectName}>
                            {projectName}
                        </span>
                    </div>

                    <div className="flex items-center px-4 py-3 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors group relative">
                        <span className="text-sm text-gray-700 cursor-help hover:text-blue-600 transition-colors" title={startDate}>
                            {startDate}
                        </span>
                    </div>

                    <div className="flex items-center px-4 py-3 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors">
                        <span className="text-sm text-gray-700">{duration} d</span>
                    </div>

                    <div className="flex items-center px-4 py-3 border-b border-gray-200 bg-white hover:bg-gray-50 transition-colors">
                        <span className={`text-xs px-3 py-1 rounded-full text-white font-semibold ${statusColors[status]}`}>
                            {status}
                        </span>
                    </div>

                    {months.map((month, idx) => (
                        <div key={idx} className="relative border-b border-l border-gray-200 bg-white hover:bg-gray-50 transition-colors">
                            {ganttPos.month === idx && (
                                <div
                                    className={`absolute top-1/2 -translate-y-1/2 h-7 ${statusColors[status]} rounded-md shadow-md hover:shadow-lg transition-all cursor-pointer`}
                                    style={{
                                        left: ganttPos.left,
                                        width: ganttPos.width,
                                        minWidth: "20px",
                                    }}
                                    onMouseEnter={(e) => {
                                        setHoveredTask(task);
                                        setTooltipPos({ x: e.clientX, y: e.clientY });
                                    }}
                                    onMouseMove={(e) => {
                                        setTooltipPos({ x: e.clientX, y: e.clientY });
                                    }}
                                    onMouseLeave={() => setHoveredTask(null)}
                                />
                            )}
                        </div>
                    ))}
                </div>

                {!isCollapsed && hasChildren && task.children.map((child) => renderTask(child, level + 1))}
            </React.Fragment>
        );
    };

    if (!data) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-semibold">Loading Gantt Chart...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-linear-to-br from-gray-50 via-white to-gray-50 p-6">
            <div className="max-w-full mx-auto">
                {/* Main Content */}
                <div className="bg-white rounded-xl overflow-hidden border border-gray-200">
                    {/* Fixed Header */}
                    <div className="grid gap-0 bg-linear-to-r from-slate-700 via-slate-800 to-slate-900 sticky top-0 z-20" style={{ gridTemplateColumns: "350px 200px 120px 100px 120px repeat(12, 100px)" }}>
                        <div
                            className="flex items-center px-4 py-4 cursor-pointer hover:bg-blue-700 transition-colors relative group"
                            onClick={() => {
                                setActiveFilter(activeFilter === "taskName" ? null : "taskName");
                                setSearchTerm("");
                            }}
                        >
                            <span className="text-white font-bold text-sm">Task Name</span>
                            {filters.taskName.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-white text-blue-600 text-xs rounded-full font-bold">
                                    {filters.taskName.length}
                                </span>
                            )}
                            {activeFilter === "taskName" && (
                                <FilterDropdown columnKey="taskName" title="Task Name" />
                            )}
                        </div>

                        <div
                            className="flex items-center px-4 py-4 cursor-pointer hover:bg-blue-700 transition-colors relative"
                            onClick={() => {
                                setActiveFilter(activeFilter === "projectName" ? null : "projectName");
                                setSearchTerm("");
                            }}
                        >
                            <span className="text-white font-bold text-sm">Project</span>
                            {filters.projectName.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-white text-blue-600 text-xs rounded-full font-bold">
                                    {filters.projectName.length}
                                </span>
                            )}
                            {activeFilter === "projectName" && (
                                <FilterDropdown columnKey="projectName" title="Project Name" />
                            )}
                        </div>

                        <div
                            className="flex items-center px-4 py-4 cursor-pointer hover:bg-blue-700 transition-colors relative"
                            onClick={() => {
                                setActiveFilter(activeFilter === "startDate" ? null : "startDate");
                                setSearchTerm("");
                            }}
                        >
                            <span className="text-white font-bold text-sm">Start</span>
                            {filters.startDate.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-white text-blue-600 text-xs rounded-full font-bold">
                                    {filters.startDate.length}
                                </span>
                            )}
                            {activeFilter === "startDate" && (
                                <FilterDropdown columnKey="startDate" title="Start Date" />
                            )}
                        </div>

                        <div
                            className="flex items-center px-4 py-4 cursor-pointer hover:bg-blue-700 transition-colors relative"
                            onClick={() => {
                                setActiveFilter(activeFilter === "duration" ? null : "duration");
                                setSearchTerm("");
                            }}
                        >
                            <span className="text-white font-bold text-sm">Days</span>
                            {filters.duration.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-white text-blue-600 text-xs rounded-full font-bold">
                                    {filters.duration.length}
                                </span>
                            )}
                            {activeFilter === "duration" && (
                                <FilterDropdown columnKey="duration" title="Duration" />
                            )}
                        </div>

                        <div
                            className="flex items-center px-4 py-4 cursor-pointer hover:bg-blue-700 transition-colors relative"
                            onClick={() => {
                                setActiveFilter(activeFilter === "status" ? null : "status");
                                setSearchTerm("");
                            }}
                        >
                            <span className="text-white font-bold text-sm">Status</span>
                            {filters.status.length > 0 && (
                                <span className="ml-2 px-2 py-0.5 bg-white text-blue-600 text-xs rounded-full font-bold">
                                    {filters.status.length}
                                </span>
                            )}
                            {activeFilter === "status" && (
                                <FilterDropdown columnKey="status" title="Status" />
                            )}
                        </div>

                        {months.map((month) => (
                            <div key={month} className="flex items-center justify-center px-4 py-4 text-white font-bold text-sm border-l border-blue-500">
                                {month}
                            </div>
                        ))}
                    </div>
                    <div className="overflow-x-auto h-screen overflow-y-auto">
                        {filteredTasks.map((task) => renderTask(task))}
                    </div>
                </div>
            </div>

            {/* Tooltip */}
            {hoveredTask && (
                <div
                    className="fixed z-50 bg-white rounded-lg shadow-2xl border border-gray-300 p-4 pointer-events-none max-w-sm"
                    style={{
                        left: tooltipPos.x + 20,
                        top: tooltipPos.y - 100,
                    }}
                >
                    <h3 className="font-bold text-gray-900 mb-3 text-base">
                        {hoveredTask.taskName || hoveredTask.title}
                    </h3>
                    <div className="space-y-2.5 text-sm">
                        <p className="text-gray-700">
                            <span className="font-semibold text-gray-800">Project:</span> <span className="text-gray-600">{hoveredTask.project?.projectName || "N/A"}</span>
                        </p>
                        <p className="text-gray-700">
                            <span className="font-semibold text-gray-800">Start Date:</span> <span className="text-gray-600">{new Date(hoveredTask.startDate).toLocaleDateString()}</span>
                        </p>
                        <p className="text-gray-700">
                            <span className="font-semibold text-gray-800">End Date:</span> <span className="text-gray-600">{new Date(hoveredTask.endDate).toLocaleDateString()}</span>
                        </p>
                        <p className="text-gray-700">
                            <span className="font-semibold text-gray-800">Duration:</span> <span className="text-gray-600">{hoveredTask.duration} days</span>
                        </p>
                        <p className="text-gray-700">
                            <span className="font-semibold text-gray-800">Status:</span>{" "}
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-white text-xs font-semibold ${statusColors[hoveredTask.status]}`}>
                                {hoveredTask.status}
                            </span>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GanttChart;