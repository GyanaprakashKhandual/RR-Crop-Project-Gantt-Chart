"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import InputBase from "@mui/material/InputBase";
import IconButton from "@mui/material/IconButton";
import Chip from "@mui/material/Chip";
import Checkbox from "@mui/material/Checkbox";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import ClearIcon from "@mui/icons-material/Clear";
import { STATUS_CONFIG } from "../utils/Utils";

function FilterPanel({ title, options, selected, onChange, onClose }) {
  const [search, setSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(search.toLowerCase()),
  );
  const allSelected = selected.length === options.length && options.length > 0;

  const toggle = (val) => {
    onChange(
      selected.includes(val)
        ? selected.filter((v) => v !== val)
        : [...selected, val],
    );
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.18 }}
      className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden"
    >
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5 border border-gray-200">
          <SearchIcon style={{ fontSize: 16, color: "#9CA3AF" }} />
          <input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title}...`}
            className="bg-transparent text-sm outline-none w-full text-black placeholder-gray-400"
          />
        </div>
      </div>
      <div className="max-h-60 overflow-y-auto p-2">
        <label className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer border-b border-gray-100 mb-1">
          <Checkbox
            size="small"
            checked={allSelected}
            indeterminate={selected.length > 0 && !allSelected}
            onChange={() => onChange(allSelected ? [] : options)}
            sx={{
              padding: 0,
              color: "#D1D5DB",
              "&.Mui-checked": { color: "#111827" },
              "&.MuiCheckbox-indeterminate": { color: "#111827" },
            }}
          />
          <span className="text-sm font-semibold text-black">Select All</span>
        </label>
        {filtered.map((val) => (
          <label
            key={val}
            className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer"
          >
            <Checkbox
              size="small"
              checked={selected.includes(val)}
              onChange={() => toggle(val)}
              sx={{
                padding: 0,
                color: "#D1D5DB",
                "&.Mui-checked": { color: "#111827" },
              }}
            />
            {title === "Status" ? (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{
                  background: STATUS_CONFIG[val]?.bg,
                  color: STATUS_CONFIG[val]?.text,
                }}
              >
                {STATUS_CONFIG[val]?.label || val}
              </span>
            ) : (
              <span className="text-sm text-gray-700 truncate">{val}</span>
            )}
          </label>
        ))}
        {filtered.length === 0 && (
          <div className="text-sm text-gray-400 text-center py-4">
            No results
          </div>
        )}
      </div>
      {selected.length > 0 && (
        <div className="p-2 border-t border-gray-100">
          <button
            onClick={() => onChange([])}
            className="w-full text-xs text-red-500 hover:bg-red-50 rounded-lg py-1.5 transition-colors font-medium"
          >
            Clear {selected.length} selected
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default function Toolbar({
  searchQuery,
  setSearchQuery,
  filters,
  updateFilter,
  clearAllFilters,
  filterOptions,
  activeFilterCount,
  collapseAll,
  expandAll,
}) {
  const [openFilter, setOpenFilter] = useState(null);

  const filterDefs = [
    { key: "taskName", label: "Task" },
    { key: "projectName", label: "Project" },
    { key: "status", label: "Status" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 flex-1 min-w-50 max-w-sm">
        <SearchIcon style={{ fontSize: 18, color: "#9CA3AF" }} />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tasks or projects..."
          className="bg-transparent text-sm outline-none flex-1 text-black placeholder-gray-400"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery("")}>
            <ClearIcon style={{ fontSize: 16, color: "#9CA3AF" }} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {filterDefs.map((f) => (
          <div key={f.key} className="relative">
            <button
              onClick={() => setOpenFilter(openFilter === f.key ? null : f.key)}
              className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-xl border transition-all font-medium ${
                filters[f.key].length > 0
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
              }`}
            >
              <FilterListIcon style={{ fontSize: 16 }} />
              {f.label}
              {filters[f.key].length > 0 && (
                <span className="bg-white text-black text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {filters[f.key].length}
                </span>
              )}
            </button>
            <AnimatePresence>
              {openFilter === f.key && (
                <FilterPanel
                  title={f.label}
                  options={filterOptions[f.key]}
                  selected={filters[f.key]}
                  onChange={(vals) => updateFilter(f.key, vals)}
                  onClose={() => setOpenFilter(null)}
                />
              )}
            </AnimatePresence>
          </div>
        ))}

        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 text-sm px-3 py-2 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
          >
            <ClearIcon style={{ fontSize: 16 }} />
            Clear all
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <button
          onClick={expandAll}
          title="Expand all"
          className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors text-gray-600"
        >
          <UnfoldMoreIcon style={{ fontSize: 18 }} />
        </button>
        <button
          onClick={collapseAll}
          title="Collapse all"
          className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors text-gray-600"
        >
          <UnfoldLessIcon style={{ fontSize: 18 }} />
        </button>
      </div>
    </div>
  );
}
