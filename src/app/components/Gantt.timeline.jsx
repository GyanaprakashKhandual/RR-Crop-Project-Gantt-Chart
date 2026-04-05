"use client";
import { motion } from "framer-motion";
import { calculateBarPosition, STATUS_CONFIG } from "../utils/Utils";
import Tooltip from "@mui/material/Tooltip";

const MONTH_WIDTH = 80;

export default function GanttTimeline({
  task,
  months,
  minDate,
  maxDate,
  onBarClick,
  isHovered,
}) {
  const totalWidth = months.length * MONTH_WIDTH;
  const { left, width } = calculateBarPosition(
    task.startDate,
    task.endDate,
    minDate,
    maxDate,
  );
  const status = task.status || "pending";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  const leftPx = (left / 100) * totalWidth;
  const widthPx = Math.max(4, (width / 100) * totalWidth);

  return (
    <div
      className="relative flex-1 h-full"
      style={{ minWidth: totalWidth, width: totalWidth }}
    >
      {months.map((m, i) => (
        <div
          key={`${m.year}-${m.month}`}
          className="absolute top-0 bottom-0 border-l border-gray-100"
          style={{ left: i * MONTH_WIDTH, width: MONTH_WIDTH }}
        />
      ))}

      <Tooltip
        title={`${task.taskName || task.title} · ${task.duration}d`}
        placement="top"
        arrow
        slotProps={{
          tooltip: {
            style: { fontSize: "12px", background: "#111827", borderRadius: 8 },
          },
          arrow: { style: { color: "#111827" } },
        }}
      >
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
          style={{
            position: "absolute",
            left: leftPx,
            width: widthPx,
            top: "50%",
            transform: "translateY(-50%)",
            transformOrigin: "left center",
            height: 24,
            borderRadius: 6,
            background: statusCfg.color,
            cursor: "pointer",
            boxShadow: isHovered
              ? `0 0 0 2px white, 0 0 0 4px ${statusCfg.color}`
              : "0 1px 3px rgba(0,0,0,0.12)",
            transition: "box-shadow 0.15s ease",
            zIndex: 2,
          }}
          onClick={(e) => {
            e.stopPropagation();
            onBarClick(task, { x: e.clientX, y: e.clientY });
          }}
          onMouseEnter={(e) => {
            onBarClick(task, { x: e.clientX, y: e.clientY }, true);
          }}
          onMouseLeave={() => {
            onBarClick(null, null, true);
          }}
        >
          {widthPx > 60 && (
            <span
              className="absolute inset-0 flex items-center px-2 text-white text-xs font-medium truncate"
              style={{ fontSize: 11 }}
            >
              {task.taskName || task.title}
            </span>
          )}
        </motion.div>
      </Tooltip>
    </div>
  );
}

export { MONTH_WIDTH };
