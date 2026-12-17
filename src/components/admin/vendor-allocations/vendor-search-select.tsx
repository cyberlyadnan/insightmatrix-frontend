"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckSquare,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Vendor } from "@/types/vendor";

export type VendorItem = Vendor;

type VendorSearchSelectProps = {
  values: string[];
  onChange: (vendorIds: string[], vendors?: VendorItem[]) => void;
  vendors: VendorItem[];
  disabled?: boolean;
  required?: boolean;
  error?: string;
};

const STATUS_CONFIG: Record<string, { label: string; badgeClass: string; dotClass: string }> = {
  active: {
    label: "Active",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    dotClass: "bg-emerald-500",
  },
  paused: {
    label: "Paused",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/60",
    dotClass: "bg-amber-500",
  },
  suspended: {
    label: "Suspended",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/60",
    dotClass: "bg-rose-500",
  },
  inactive: {
    label: "Inactive",
    badgeClass: "bg-gray-100 text-gray-700 border-gray-200",
    dotClass: "bg-gray-400",
  },
};

const INITIAL_VENDOR_LIMIT = 100;
const VENDOR_RENDER_STEP = 100;

export function VendorSearchSelect({
  values,
  onChange,
  vendors,
  disabled = false,
  required = false,
  error,
}: VendorSearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_VENDOR_LIMIT);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedSet = useMemo(() => new Set(values), [values]);
  const selectedVendors = useMemo(
    () => vendors.filter((v) => selectedSet.has(v.id)),
    [vendors, selectedSet]
  );

  const handleClose = () => {
    setOpen(false);
    setSearch("");
    setStatusFilter("all");
    setVisibleLimit(INITIAL_VENDOR_LIMIT);
  };

  const handleToggle = () => {
    if (disabled) return;
    if (open) {
      handleClose();
    } else {
      setOpen(true);
    }
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        handleClose();
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: vendors.length };
    for (const v of vendors) {
      const st = v.status || "active";
      counts[st] = (counts[st] || 0) + 1;
    }
    return counts;
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      if (statusFilter !== "all" && v.status !== statusFilter) {
        return false;
      }
      if (!q) return true;

      const nameMatch = v.companyName?.toLowerCase().includes(q);
      const codeMatch = v.vendorCode?.toLowerCase().includes(q);
      const contactMatch = v.contactPerson?.toLowerCase().includes(q);
      const emailMatch = v.email?.toLowerCase().includes(q);
      const phoneMatch = v.phone?.toLowerCase().includes(q);

      return Boolean(nameMatch || codeMatch || contactMatch || emailMatch || phoneMatch);
    });
  }, [vendors, search, statusFilter]);

  const assignableFiltered = useMemo(
    () => filteredVendors.filter((v) => v.status !== "suspended"),
    [filteredVendors]
  );

  const handleToggleVendor = (vendor: VendorItem) => {
    if (vendor.status === "suspended") return;
    const next = selectedSet.has(vendor.id)
      ? values.filter((id) => id !== vendor.id)
      : [...values, vendor.id];
    const nextSet = new Set(next);
    onChange(
      next,
      vendors.filter((v) => nextSet.has(v.id))
    );
  };

  const handleSelectAllFiltered = () => {
    const nextSet = new Set([...values, ...assignableFiltered.map((v) => v.id)]);
    const next = Array.from(nextSet);
    onChange(
      next,
      vendors.filter((v) => nextSet.has(v.id))
    );
  };

  const handleClearAll = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (disabled) return;
    onChange([], []);
  };

  return (
    <div ref={containerRef} className="relative space-y-2">
      {required && (
        <input
          type="text"
          value={values.length > 0 ? "selected" : ""}
          onChange={() => {}}
          required={required}
          className="sr-only"
          tabIndex={-1}
        />
      )}

      {/* Main Trigger Button */}
      <div
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls="vendor-options-list"
        onClick={handleToggle}
        className={cn(
          "w-full text-left rounded-xl border bg-white transition-all cursor-pointer select-none",
          "focus:outline-none focus:ring-2 focus:ring-brand-primary/20",
          open
            ? "border-brand-primary ring-2 ring-brand-primary/10 shadow-sm"
            : "border-gray-200 hover:border-gray-300 shadow-xs",
          disabled && "bg-gray-50/80 cursor-not-allowed opacity-75",
          error && "border-rose-300 ring-rose-50"
        )}
      >
        {values.length > 0 ? (
          <div className="flex items-center justify-between p-3 min-h-[52px] gap-3">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-bold text-xs border border-teal-200">
                <CheckSquare className="h-3.5 w-3.5 text-teal-600" />
                {values.length} {values.length === 1 ? "Vendor" : "Vendors"} Selected
              </span>

              {selectedVendors.slice(0, 3).map((v) => (
                <span
                  key={v.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-100 text-gray-800 text-xs font-medium border border-gray-200 max-w-[180px] truncate"
                >
                  <span className="font-mono text-[11px] font-bold text-teal-700">
                    {v.vendorCode}
                  </span>
                  <span className="truncate">{v.companyName}</span>
                </span>
              ))}

              {values.length > 3 && (
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  +{values.length - 3} more
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {!disabled && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  title="Clear all vendor selections"
                  className="px-2 py-1 text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md transition"
                >
                  Clear all
                </button>
              )}
              <div className="p-1 text-gray-400">
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    open && "rotate-180 text-brand-primary"
                  )}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3.5 min-h-[50px]">
            <div className="flex items-center gap-2.5 text-gray-500 text-sm">
              <Search className="h-4 w-4 text-gray-400" />
              <span>
                Select vendor partners ({vendors.length} available — click to select multiple)…
              </span>
            </div>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-gray-400 transition-transform duration-200",
                open && "rotate-180"
              )}
            />
          </div>
        )}
      </div>

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

      {/* Floating Search & Multi-Select Popover */}
      {open && !disabled && (
        <div
          id="vendor-options-list"
          className="absolute z-50 left-0 right-0 top-full mt-1.5 rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150"
        >
          {/* Search Header */}
          <div className="p-3 border-b border-gray-100 bg-gray-50/70 space-y-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by vendor name, code, contact person, or email…"
                className="w-full h-10 pl-9 pr-9 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Quick Status Filter Tabs + Bulk Selection */}
            <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider pl-1 flex items-center gap-1">
                  <SlidersHorizontal className="h-3 w-3" />
                  Status:
                </span>
                {(["all", "active", "paused", "suspended"] as const).map((st) => {
                  const count = statusCounts[st] ?? 0;
                  if (st !== "all" && count === 0) return null;
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg font-medium transition whitespace-nowrap flex items-center gap-1.5 text-xs",
                        active
                          ? "bg-gray-900 text-white shadow-xs"
                          : "bg-white text-gray-600 border border-gray-200/80 hover:bg-gray-100"
                      )}
                    >
                      <span className="capitalize">{st}</span>
                      <span
                        className={cn(
                          "px-1 py-0.2 rounded-full text-[10px] font-semibold",
                          active ? "bg-gray-800 text-gray-200" : "bg-gray-100 text-gray-500"
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllFiltered}
                  disabled={assignableFiltered.length === 0}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg border border-teal-200 transition disabled:opacity-40"
                >
                  Select All Filtered ({assignableFiltered.length})
                </button>
                {values.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleClearAll()}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition"
                  >
                    Deselect All
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Vendor List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 p-1.5">
            {filteredVendors.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <AlertCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-gray-700">No vendors found</p>
                <p className="text-xs text-gray-400 mt-1">
                  {search
                    ? `No vendors match "${search}". Try adjusting your search query.`
                    : "No vendors available for this status filter."}
                </p>
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                    className="mt-3 text-xs font-semibold text-brand-primary hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {filteredVendors.slice(0, visibleLimit).map((vendor) => {
                  const isSelected = selectedSet.has(vendor.id);
                  const isSuspended = vendor.status === "suspended";
                  const statusCfg =
                    STATUS_CONFIG[vendor.status || "active"] || STATUS_CONFIG.active;

                  return (
                    <div
                      key={vendor.id}
                      onClick={() => handleToggleVendor(vendor)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all my-0.5",
                        isSuspended
                          ? "opacity-55 cursor-not-allowed bg-gray-50/50 border border-transparent text-gray-500"
                          : isSelected
                            ? "bg-teal-50/70 border border-teal-200/80 text-gray-900 cursor-pointer"
                            : "hover:bg-gray-50/90 border border-transparent text-gray-700 cursor-pointer"
                      )}
                    >
                      <div className="shrink-0 flex items-center justify-center">
                        {isSelected ? (
                          <div className="h-5 w-5 rounded-md bg-teal-600 text-white flex items-center justify-center shadow-2xs">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 rounded-md border-2 border-gray-300 bg-white" />
                        )}
                      </div>

                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 shrink-0">
                        {vendor.vendorCode}
                      </span>

                      <span className="text-sm font-semibold text-gray-900 truncate flex-1 min-w-0">
                        {vendor.companyName}
                      </span>

                      <span className="text-xs text-gray-500 shrink-0 items-center gap-2 font-medium max-w-[200px] truncate hidden sm:inline-flex">
                        {vendor.contactPerson && (
                          <span className="truncate">{vendor.contactPerson}</span>
                        )}
                        {vendor.email && (
                          <span className="text-gray-400 truncate">({vendor.email})</span>
                        )}
                      </span>

                      {typeof vendor.totalCompletes === "number" ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0 border border-slate-200 hidden md:inline-flex">
                          {vendor.totalCompletes.toLocaleString()} completes
                        </span>
                      ) : null}

                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                          statusCfg.badgeClass
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", statusCfg.dotClass)} />
                        {statusCfg.label}
                      </span>
                    </div>
                  );
                })}
                {filteredVendors.length > visibleLimit && (
                  <div className="py-2.5 text-center bg-slate-50/70">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((prev) => prev + VENDOR_RENDER_STEP)}
                      className="text-xs font-bold text-teal-700 hover:text-teal-900 px-3 py-1.5 rounded-lg bg-white border border-gray-200 shadow-2xs transition"
                    >
                      Show {Math.min(VENDOR_RENDER_STEP, filteredVendors.length - visibleLimit)}{" "}
                      more ({(filteredVendors.length - visibleLimit).toLocaleString()} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 px-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>
              Showing {filteredVendors.length} of {vendors.length} vendors ·{" "}
              <strong className="text-teal-700">{values.length} selected</strong>
            </span>
            <button
              type="button"
              onClick={handleClose}
              className="px-3 py-1 bg-gray-900 text-white font-semibold rounded-lg text-xs hover:bg-gray-800 transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
