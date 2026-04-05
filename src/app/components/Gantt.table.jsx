"use client";
import { useState, useRef, useCallback } from "react";
import { flattenTasks } from "../utils/ganttUtils";
import TaskRow, { FIXED_COLS_WIDTH } from "./TaskRow";
import TaskTooltip from "./TaskTooltip";
import { MONTH_WIDTH } from "./GanttTimeline";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function GanttTable({
  hierarchyTasks,
  collapsedRows,
  toggleRow,
  months,
  minDate,
  maxDate,
}) {
  const [selectedTask, setSelectedTask] = useState(null);
  const [selectedPos, setSelectedPos] = useState({ x: 0, y: 0 });
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const containerRef = useRef(null);

  const flatTasks = flattenTasks(hierarchyTasks, collapsedRows);

  const handleBarInteraction = useCallback((task, pos, isHover = false) => {
    if (isHover) {
      setHoveredTaskId(task ? task._id : null);
      return;
    }
    if (!task) {
      setSelectedTask(null);
      return;
    }
    setSelectedTask((prev) => (prev?._id === task._id ? null : task));
    setSelectedPos(pos);
  }, []);

  const totalTimelineWidth = months.length * MONTH_WIDTH;

  const groupedMonths = months.reduce((acc, m) => {
    const existing = acc.find((g) => g.year === m.year);
    if (existing) existing.months.push(m);
    else acc.push({ year: m.year, months: [m] });
    return acc;
  }, []);

  return (
    <div className="relative flex-1 min-h-0 bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col">
      <div className="overflow-auto flex-1" ref={containerRef}>
        <div style={{ minWidth: FIXED_COLS_WIDTH + 200 + totalTimelineWidth }}>
          <div className="flex sticky top-0 z-10 bg-black text-white">
            <div
              className="flex-shrink-0 flex items-center px-4 py-3 border-r border-gray-700 font-semibold text-sm"
              style={{ width: FIXED_COLS_WIDTH }}
            >
              Task Name
            </div>
            <div
              className="flex-shrink-0 hidden sm:flex items-center px-3 py-3 border-r border-gray-700 font-semibold text-sm"
              style={{ width: 120 }}
            >
              Status
            </div>
            <div
              className="flex-shrink-0 hidden md:flex items-center px-3 py-3 border-r border-gray-700 font-semibold text-sm"
              style={{ width: 80 }}
            >
              Days
            </div>
            <div
              className="flex-1 relative"
              style={{ minWidth: totalTimelineWidth }}
            >
              <div className="flex border-b border-gray-700">
                {groupedMonths.map((group) => (
                  <div
                    key={group.year}
                    className="flex-shrink-0 px-3 py-1 text-xs font-bold text-gray-300 border-r border-gray-700"
                    style={{ width: group.months.length * MONTH_WIDTH }}
                  >
                    {group.year}
                  </div>
                ))}
              </div>
              <div className="flex">
                {months.map((m, i) => (
                  <div
                    key={`${m.year}-${m.month}`}
                    className="flex-shrink-0 flex items-center justify-center py-1.5 text-xs font-medium text-gray-300 border-r border-gray-700"
                    style={{ width: MONTH_WIDTH }}
                  >
                    {m.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div onClick={() => setSelectedTask(null)}>
            {flatTasks.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
                No tasks match the current filters
              </div>
            ) : (
              flatTasks.map((task, i) => (
                <TaskRow
                  key={task._id}
                  task={task}
                  level={task.level}
                  index={i}
                  collapsedRows={collapsedRows}
                  toggleRow={toggleRow}
                  months={months}
                  minDate={minDate}
                  maxDate={maxDate}
                  onBarClick={handleBarInteraction}
                  onBarHover={setHoveredTaskId}
                  hoveredTaskId={hoveredTaskId}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {selectedTask && (
        <div className="fixed inset-0 z-40 pointer-events-none">
          <div className="pointer-events-auto">
            <TaskTooltip
              task={selectedTask}
              anchorPos={selectedPos}
              onClose={() => setSelectedTask(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
