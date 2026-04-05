"use client";
import { STATUS_CONFIG } from "../utils/Utils";
import HistoryIcon from "@mui/icons-material/History";

export default function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
      {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
        <div key={key} className="flex items-center gap-1.5">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ background: cfg.color }}
          />
          <span className="text-xs text-gray-500 font-medium">{cfg.label}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <HistoryIcon style={{ fontSize: 14, color: "#8B5CF6" }} />
        <span className="text-xs text-gray-500 font-medium">Has Revisions</span>
      </div>
    </div>
  );
}
