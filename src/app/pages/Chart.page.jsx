"use client";
import { motion } from "framer-motion";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import SummaryCards from "../components/Summary.card";
import Toolbar from "../components/Toolbar";
import GanttTable from "../components/Gantt.table";
import Legend from "../components/Legend";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useGanttData } from "../hooks/useGanttData";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#111827" },
    secondary: { main: "#6B7280" },
    background: { default: "#F9FAFB", paper: "#FFFFFF" },
    text: { primary: "#111827", secondary: "#6B7280" },
  },
  typography: {
    fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
  },
  components: {
    MuiButton: {
      styleOverrides: { root: { textTransform: "none", borderRadius: 10 } },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 8 } } },
    MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 8 } } },
  },
});

export default function GanttPage() {
  const {
    hierarchyTasks,
    filteredTasks,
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
  } = useGanttData();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 shrink-0"
        >
          <div className="max-w-full flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center">
                <BarChartIcon style={{ color: "white", fontSize: 20 }} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-black leading-tight">
                  Gantt Chart
                </h1>
                <p className="text-xs text-gray-400 font-medium">
                  Project Timeline Overview
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="hidden sm:inline">
                Showing{" "}
                <span className="font-semibold text-black">
                  {filteredTasks.length}
                </span>{" "}
                tasks
              </span>
            </div>
          </div>
        </motion.header>

        <main className="flex-1 flex flex-col p-4 sm:p-6 gap-4 min-h-0">
          <SummaryCards summary={summary} />

          <Toolbar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filters={filters}
            updateFilter={updateFilter}
            clearAllFilters={clearAllFilters}
            filterOptions={filterOptions}
            activeFilterCount={activeFilterCount}
            collapseAll={collapseAll}
            expandAll={expandAll}
          />

          <div
            className="flex-1 flex flex-col min-h-0"
            style={{ minHeight: 400 }}
          >
            <GanttTable
              hierarchyTasks={hierarchyTasks}
              collapsedRows={collapsedRows}
              toggleRow={toggleRow}
              months={months}
              minDate={minDate}
              maxDate={maxDate}
            />
          </div>

          <div className="shrink-0 flex items-center justify-between flex-wrap gap-2">
            <Legend />
            <span className="text-xs text-gray-400">
              Click any task bar to view details
            </span>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}
