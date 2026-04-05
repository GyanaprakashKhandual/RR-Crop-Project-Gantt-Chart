"use client";
import { motion } from "framer-motion";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const cards = [
  {
    key: "totalTasks",
    label: "Total Tasks",
    icon: AssignmentIcon,
    color: "#111827",
    border: "#E5E7EB",
    iconBg: "#F9FAFB",
  },
  {
    key: "revisedTasksCount",
    label: "Revised",
    icon: AutorenewIcon,
    color: "#7C3AED",
    border: "#DDD6FE",
    iconBg: "#F5F3FF",
  },
  {
    key: "pendingTasks",
    label: "Pending",
    icon: PendingActionsIcon,
    color: "#D97706",
    border: "#FDE68A",
    iconBg: "#FFFBEB",
  },
  {
    key: "completedTasks",
    label: "Completed",
    icon: CheckCircleOutlineIcon,
    color: "#059669",
    border: "#A7F3D0",
    iconBg: "#ECFDF5",
  },
];

export default function SummaryCards({ summary }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        const value = summary?.[card.key] ?? 0;
        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, duration: 0.4, ease: "easeOut" }}
            className="bg-white rounded-xl p-4 flex items-center gap-3"
            style={{ border: `1px solid ${card.border}` }}
          >
            <div
              className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: card.iconBg }}
            >
              <Icon style={{ color: card.color, fontSize: 20 }} />
            </div>
            <div>
              <div className="text-2xl font-bold text-black leading-none">
                {value}
              </div>
              <div className="text-xs text-gray-500 mt-0.5 font-medium">
                {card.label}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
