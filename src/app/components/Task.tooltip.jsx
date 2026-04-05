"use client";
import { motion, AnimatePresence } from "framer-motion";
import {
  STATUS_CONFIG,
  PROJECT_STATUS_CONFIG,
  formatDate,
} from "../utils/Utils";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import TimerIcon from "@mui/icons-material/Timer";
import FolderIcon from "@mui/icons-material/Folder";
import HistoryIcon from "@mui/icons-material/History";
import AccountTreeIcon from "@mui/icons-material/AccountTree";

export default function TaskTooltip({ task, anchorPos, onClose }) {
  if (!task) return null;

  const taskName = task.taskName || task.title || "Untitled";
  const status = task.status || "pending";
  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const projectName = task.project?.projectName || "No Project";
  const projectStatus = task.project?.status;
  const projCfg = PROJECT_STATUS_CONFIG[projectStatus];

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1200;
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 800;

  const panelWidth = 320;
  const panelHeight = 360;

  let left = anchorPos.x + 16;
  let top = anchorPos.y - 16;

  if (left + panelWidth > viewportWidth - 16)
    left = anchorPos.x - panelWidth - 16;
  if (top + panelHeight > viewportHeight - 16)
    top = viewportHeight - panelHeight - 16;
  if (top < 16) top = 16;

  return (
    <AnimatePresence>
      <motion.div
        key={task._id}
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden pointer-events-auto"
        style={{ left, top, width: panelWidth }}
      >
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-black text-base leading-tight truncate">
                {taskName}
              </h3>
              {task.parentTask && (
                <div className="flex items-center gap-1 mt-1">
                  <AccountTreeIcon style={{ fontSize: 12, color: "#9CA3AF" }} />
                  <span className="text-xs text-gray-400 truncate">
                    {task.parentTask.taskName}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="shrink-0 p-1 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <CloseIcon style={{ fontSize: 16, color: "#6B7280" }} />
            </button>
          </div>
          <div className="mt-2">
            <span
              className="inline-flex items-center text-xs px-2.5 py-1 rounded-full font-semibold"
              style={{ background: statusCfg.bg, color: statusCfg.text }}
            >
              {statusCfg.label}
            </span>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <FolderIcon
              style={{ fontSize: 16, color: "#9CA3AF", marginTop: 2 }}
            />
            <div>
              <div className="text-xs text-gray-400 font-medium">Project</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-medium text-black">
                  {projectName}
                </span>
                {projCfg && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                    style={{ background: projCfg.bg, color: projCfg.color }}
                  >
                    {projCfg.label}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarTodayIcon
              style={{ fontSize: 16, color: "#9CA3AF", marginTop: 2 }}
            />
            <div>
              <div className="text-xs text-gray-400 font-medium">Timeline</div>
              <div className="text-sm text-black mt-0.5">
                {formatDate(task.startDate)} → {formatDate(task.endDate)}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <TimerIcon
              style={{ fontSize: 16, color: "#9CA3AF", marginTop: 2 }}
            />
            <div>
              <div className="text-xs text-gray-400 font-medium">Duration</div>
              <div className="text-sm font-semibold text-black mt-0.5">
                {task.duration} days
              </div>
            </div>
          </div>

          {task.revisions && task.revisions.length > 0 && (
            <div className="flex items-start gap-3">
              <HistoryIcon
                style={{ fontSize: 16, color: "#9CA3AF", marginTop: 2 }}
              />
              <div>
                <div className="text-xs text-gray-400 font-medium">
                  Revisions ({task.revisions.length})
                </div>
                <div className="mt-1 space-y-1">
                  {task.revisions.map((rev) => (
                    <div
                      key={rev._id}
                      className="text-xs text-gray-600 bg-gray-50 rounded-lg px-2 py-1"
                    >
                      <span className="font-medium">
                        {formatDate(rev.revisedDate)}
                      </span>
                      {rev.revisionReason && (
                        <span className="text-gray-400 ml-1">
                          — {rev.revisionReason}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
