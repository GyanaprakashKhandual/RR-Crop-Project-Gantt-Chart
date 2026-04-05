'use client'
import { motion } from "framer-motion";
import IconButton from "@mui/material/IconButton";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import HistoryIcon from "@mui/icons-material/History";
import { STATUS_CONFIG } from "../utils/ganttUtils";
import GanttTimeline, { MONTH_WIDTH } from "./GanttTimeline";

const ROW_HEIGHT = 48;
const FIXED_COLS_WIDTH = 340;

export default function TaskRow({
  task,
  level,
  index,
  collapsedRows,
  toggleRow,
  months,
  minDate,
  maxDate,
  onBarHover,
  onBarClick,
  hoveredTaskId,
}) {
  const hasChildren = task.children && task.children.length > 0;
  const isCollapsed = collapsedRows.has(task._id);
  const taskName = task.taskName || task.title || "Untitled";
  const status = task.status || "pending";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const isHovered = hoveredTaskId === task._id;

  return (
    <motion.div
      key={task._id}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.025, 0.4), duration: 0.3 }}
      className="flex border-b border-gray-100 group"
      style={{ height: ROW_HEIGHT, minHeight: ROW_HEIGHT }}
    >
      <div
        className="flex-shrink-0 flex items-center border-r border-gray-100 bg-white group-hover:bg-gray-50 transition-colors"
        style={{ width: FIXED_COLS_WIDTH, paddingLeft: 12 + level * 20 }}
      >
        <div className="flex items-center gap-1 flex-1 min-w-0 pr-3">
          {hasChildren ? (
            <button
              onClick={() => toggleRow(task._id)}
              className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded hover:bg-gray-200 transition-colors"
            >
              {isCollapsed ? (
                <ChevronRightIcon style={{ fontSize: 16, color: "#6B7280" }} />
              ) : (
                <KeyboardArrowDownIcon style={{ fontSize: 16, color: "#6B7280" }} />
              )}
            </button>
          ) : (
            <div className="w-5 flex-shrink-0">
              {level > 0 && (
                <div className="w-3 h-px bg-gray-300 ml-2" />
              )}
            </div>
          )}

          <span
            className="text-sm text-black font-medium truncate flex-1 min-w-0 cursor-pointer hover:text-gray-600 transition-colors"
            title={taskName}
            onClick={(e) => onBarClick(task, { x: e.clientX, y: e.clientY })}
          >
            {taskName}
          </span>

          {task.hasRevision && (
            <div className="flex-shrink-0">
              <HistoryIcon style={{ fontSize: 14, color: "#8B5CF6" }} />
            </div>
          )}
        </div>
      </div>

      <div
        className="flex-shrink-0 hidden sm:flex items-center px-3 border-r border-gray-100 bg-white group-hover:bg-gray-50 transition-colors"
        style={{ width: 120 }}
      >
        <span
          className="text-xs px-2 py-0.5 rounded-full font-semibold whitespace-nowrap"
          style={{ background: statusCfg.bg, color: statusCfg.text }}
        >
          {statusCfg.label}
        </span>
      </div>

      <div
        className="flex-shrink-0 hidden md:flex items-center px-3 border-r border-gray-100 bg-white group-hover:bg-gray-50 transition-colors text-sm text-gray-500"
        style={{ width: 80 }}
      >
        {task.duration}d
      </div>

      <div
        className="relative flex-1 overflow-hidden bg-white group-hover:bg-gray-50/50 transition-colors"
        style={{ minWidth: months.length * MONTH_WIDTH }}
      >
        <GanttTimeline
          task={task}
          months={months}
          minDate={minDate}
          maxDate={maxDate}
          onBarClick={onBarClick}
          isHovered={isHovered}
        />
      </div>
    </motion.div>
  );
}

export { ROW_HEIGHT, FIXED_COLS_WIDTH };